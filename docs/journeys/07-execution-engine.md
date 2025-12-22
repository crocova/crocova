# Execution Engine

The execution engine orchestrates journey execution with resilience features.

---

## Execution Lifecycle

```
                    ┌─────────┐
        start() ───►│ PENDING │
                    └────┬────┘
                         │ first step
                         ▼
                    ┌─────────┐
                    │ RUNNING │◄──────────────┐
                    └────┬────┘               │
                         │                    │
         ┌───────────────┼───────────────┐    │
         │               │               │    │ retry
         ▼               ▼               ▼    │
    ┌─────────┐    ┌─────────┐    ┌─────────┐ │
    │COMPLETED│    │ FAILED  │    │CANCELLED│ │
    └─────────┘    └────┬────┘    └─────────┘ │
                        │                     │
                        └─────────────────────┘
```

---

## Step Execution Flow

```
ExecuteStepEvent received
         │
         ▼
Update execution: PENDING → RUNNING (if first step)
         │
         ▼
Create JourneyStepExecution record
         │
         ▼
Build StepExecutionContext
         │
         ▼
Get executor from StepExecutorRegistry
         │
         ▼
Start timeout timer (AbortController)
         │
         ▼
executor.execute(context)
         │
    ┌────┴────┐
    │         │
    ▼         ▼
 Success   Failure
    │         │
    ▼         ▼
Merge     Check
output    retryable?
into        │
context   ┌─┴─┐
    │     │   │
    ▼     ▼   ▼
  Emit  Retry Fail
Completed     journey
Event
```

---

## Key Services

### JourneyExecutionService

Main orchestrator.

```typescript
class JourneyExecutionService {
  // Start new execution
  startExecution(options: StartExecutionOptions): Promise<JourneyExecutionDto>

  // Execute a specific step
  executeStep(executionId, stepId, steps[], context): Promise<void>

  // Complete journey successfully
  completeExecution(executionId): Promise<void>

  // Mark journey as failed
  failExecution(executionId, error, errorCode): Promise<void>

  // Retry a failed step
  retryStep(executionId, stepExecutionId, retryAttempt): Promise<void>

  // Recover from crashes
  recoverOrphanedExecutions(): Promise<void>
}
```

### StepExecutionService

Handles individual step execution with timeout management.

### StepProgressionService

Determines the next step after completion.

```typescript
resolveNextStep(steps, currentStepId, success): JourneyStep | null
```

**Logic:**

1. Find next enabled step in order
2. Return `null` if no more steps (journey complete)

---

## Retry Logic

When a step fails:

1. Check `error.retryable` flag
2. Check `retryCount < step.maxRetries`
3. If retryable: schedule retry after `step.retryDelayMs`
4. If not retryable or max retries exceeded: fail journey

**Default Retry Settings:**

- `maxRetries`: 3
- `retryDelayMs`: 1000ms (1 second)

**Retryable Errors:**

- `TIMEOUT`
- `EXTERNAL_SERVICE_ERROR`
- `RATE_LIMITED`
- `NETWORK_ERROR`

**Non-retryable Errors:**

- `VALIDATION_ERROR`
- `CONFIGURATION_ERROR`
- `CANCELLED`

---

## Timeout Management

Each step has a configurable timeout:

```typescript
// Default timeouts by step type
ANALYZE_CV: 60 seconds
END: 5 seconds
```

**Implementation:**

1. Create `AbortController`
2. Set timeout with `setTimeout`
3. Pass `abortSignal` to executor
4. Executor should check signal and abort gracefully

---

## Checkpoint & Recovery

### Checkpointing

Before each step:

1. Update `currentStepId` in execution
2. Save accumulated `context`

After each step:

1. Record `JourneyStepExecution` with status/output
2. Merge output into context

### Orphan Recovery

On server startup, `recoverOrphanedExecutions()`:

1. Find executions with status `RUNNING` or `PENDING`
2. For each orphan:
   - Find last completed step
   - Resume from next step OR restart from beginning
3. Emit `ExecuteStepEvent` to continue

---

## Fractional Indexing

Steps use fractional indexing for O(1) insertions:

```
Initial:    ["a", "b", "c"]
Insert at 1: ["a", "aV", "b", "c"]
Insert at 0: ["aP", "a", "aV", "b", "c"]
```

**Library:** `fractional-indexing` (npm)

**Benefits:**

- No re-indexing on insert
- Preserves order without gaps
- Supports arbitrary insertions

---

## Concurrency Control

### Preventing Duplicate Executions

Database constraint prevents multiple active executions per application:

```sql
CREATE UNIQUE INDEX unique_active_journey_execution
ON JourneyExecution (journeyId, applicationId)
WHERE deletedAt IS NULL
  AND status IN ('PENDING', 'RUNNING', 'PAUSED');
```

### Optimistic Locking

Journey `version` field prevents conflicts:

- Incremented on each update
- Snapshot taken at execution start
- Used to verify journey hasn't changed mid-execution

---

## Source Files

- **Execution service**: `apps/api/src/journeys/execution/services/journey-execution.service.ts`
- **Step execution**: `apps/api/src/journeys/execution/services/step-execution.service.ts`
- **Progression**: `apps/api/src/journeys/execution/services/step-progression.service.ts`
- **Repositories**: `apps/api/src/journeys/execution/repositories/`
