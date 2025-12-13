# Execution Engine

> **This document** explains how the Journey Execution Engine orchestrates the runtime processing of journeys, including the execution flow, checkpointing, and recovery mechanisms.

---

## Table of Contents

- [Overview](#overview)
- [Execution Flow Diagram](#execution-flow-diagram)
- [Starting an Execution](#starting-an-execution)
- [The Processing Loop](#the-processing-loop)
- [Checkpointing](#checkpointing)
- [Orphan Recovery](#orphan-recovery)
- [Execution State Machine](#execution-state-machine)
- [Manual Controls](#manual-controls)
- [Key Implementation Details](#key-implementation-details)

---

## Overview

The **Execution Engine** is the runtime component that actually runs journeys. When an application is submitted and matches a journey's trigger criteria, the engine:

1. Creates an execution record
2. Builds the initial context
3. Iteratively processes each step
4. Handles success/failure branching
5. Manages retries and timeouts
6. Completes or fails the execution

**Key Service:** `JourneyExecutionService`

**Source:** `src/journeys/execution/services/journey-execution.service.ts`

---

## Execution Flow Diagram

```mermaid
sequenceDiagram
    participant TL as TriggerListener
    participant JES as JourneyExecutionService
    participant ER as ExecutionsRepository
    participant SES as StepExecutionService
    participant BR as BranchingResolver
    participant EX as StepExecutor

    TL->>JES: startExecution(options)
    JES->>ER: Check for active execution
    JES->>ER: Create execution (PENDING)
    JES->>JES: Build initial context
    JES-->>TL: Return execution DTO

    Note over JES: Async processing starts

    loop processAllSteps (iterative)
        JES->>ER: Get execution status
        alt Status is PENDING
            JES->>ER: Update status → RUNNING
        end
        JES->>BR: resolveNextStep(previousStep, result)
        BR-->>JES: nextStep or null
        alt No next step
            JES->>JES: completeExecution()
        else Has next step
            JES->>ER: Checkpoint (EXECUTING)
            JES->>SES: executeStep(step, context)
            SES->>EX: execute(context)
            EX-->>SES: StepExecutionResult
            SES-->>JES: Result
            alt Step failed
                alt Has onFailureStepId
                    JES->>JES: Continue to failure branch
                else No failure branch
                    JES->>JES: failExecution()
                end
            else Step succeeded
                JES->>ER: Checkpoint (COMPLETED)
                JES->>JES: Continue loop
            end
        end
    end
```

---

## Starting an Execution

### Entry Point

Executions are started by the `TriggerListener` when domain events match journey triggers:

```typescript
// JourneyTriggerListener - handles ApplicationCreatedEvent
@OnEvent('application.created')
async handleApplicationCreated(event: ApplicationCreatedEvent) {
  const journeys = await this.findMatchingJourneys(event)
  for (const journey of journeys) {
    await this.executionService.startExecution({
      journeyId: journey.id,
      applicationId: event.applicationId,
      organizationId: event.organizationId,
      triggerData: { source: 'APPLICATION_RECEIVED' }
    })
  }
}
```

### startExecution Method

```typescript
async startExecution(options: StartExecutionOptions): Promise<JourneyExecutionDto> {
  // 1. Validate journey exists
  const journey = await this.journeysRepository.findById(options.journeyId)
  if (!journey) throw new NotFoundException()

  // 2. Check for duplicate active execution
  const hasActive = await this.executionsRepository.hasActiveExecution(
    options.journeyId,
    options.applicationId
  )
  if (hasActive) throw new ConflictException()

  // 3. Create execution record
  const execution = await this.executionsRepository.create({
    journeyId: options.journeyId,
    applicationId: options.applicationId,
    organizationId: options.organizationId,
    journeyVersion: journey.version,  // Snapshot version
    triggeredById: options.triggeredById,
    context: {},
  })

  // 4. Fetch application data and build context
  const application = await this.applicationsService.findById(options.applicationId)
  const initialContext = this.contextService.createInitialContext(
    options.triggerData || {},
    { id: application.id, ... }
  )
  await this.executionsRepository.updateContext(execution.id, initialContext)

  // 5. Emit event
  this.eventEmitter.emit('execution.started', new JourneyExecutionStartedEvent(...))

  // 6. Start processing (async - don't await)
  this.processAllSteps(execution.id, journey.steps, initialContext)
    .catch(err => this.logger.error('Error processing journey', err))

  return execution
}
```

**Key Points:**

- Version snapshot ensures consistency even if journey is modified
- Processing starts asynchronously - method returns immediately
- Duplicate executions are prevented by both application check AND database constraint

---

## The Processing Loop

### Iterative Design (Not Recursive!)

The engine uses a `while(true)` loop instead of recursion to prevent stack overflow:

```typescript
private async processAllSteps(
  executionId: string,
  steps: JourneyStep[],
  initialContext: Record<string, unknown>,
  startFromStepId: string | null = null
): Promise<void> {
  let previousStepId = startFromStepId
  let context = initialContext

  while (true) {
    // 1. Validate execution state
    const execution = await this.executionsRepository.findById(executionId)
    if (!execution || !['PENDING', 'RUNNING'].includes(execution.status)) {
      break  // Execution was cancelled/paused/failed
    }

    // 2. Update PENDING → RUNNING on first iteration
    if (execution.status === 'PENDING') {
      await this.executionsRepository.updateStatus(executionId, 'RUNNING', {
        startedAt: new Date()
      })
    }

    // 3. Resolve next step
    const nextStep = this.resolveNextStep(previousStepId, steps, context)

    // 4. No more steps → complete
    if (!nextStep) {
      await this.completeExecution(executionId, context)
      break
    }

    // 5. Checkpoint before execution
    await this.checkpoint(executionId, nextStep.id, 'EXECUTING')

    // 6. Execute the step
    const result = await this.stepExecutionService.executeStep(...)

    // 7. Handle special cases
    if (result.isAsync) break           // Wait for callback
    if (result.error?.willRetry) break  // Retry scheduled

    // 8. Handle failure
    if (!result.success) {
      if (nextStep.onFailureStepId) {
        previousStepId = nextStep.id    // Follow failure branch
        continue
      }
      await this.failExecution(executionId, result.error)
      break
    }

    // 9. Success → update context and continue
    context = this.contextService.mergeStepOutput(context, nextStep.id, result.output)
    await this.checkpoint(executionId, nextStep.id, 'COMPLETED')
    previousStepId = nextStep.id
  }
}
```

### Why Iteration Over Recursion?

| Approach      | Journey with 100 steps                       |
| ------------- | -------------------------------------------- |
| **Recursive** | Stack depth: 100 frames (potential overflow) |
| **Iterative** | Stack depth: 1 frame (constant)              |

The iterative approach also makes the code easier to reason about and debug.

---

## Checkpointing

### Purpose

Checkpointing saves execution state to the database before and after each step, enabling recovery from crashes.

### Checkpoint Structure

```typescript
{
  // Regular context data
  trigger: { source: 'APPLICATION_RECEIVED', triggeredAt: '...' },
  application: { id: '...', ... },
  steps: {
    'step-1': { output: { score: 85 } }
  },

  // Checkpoint metadata
  _checkpoint: {
    stepId: 'step-2',
    status: 'EXECUTING',        // or 'COMPLETED'
    timestamp: '2024-01-15T10:30:00Z'
  }
}
```

### Checkpoint Timing

```
┌────────────────────────────────────────────────────┐
│                    Step Execution                   │
├────────────────────────────────────────────────────┤
│                                                    │
│  [Checkpoint: EXECUTING]                           │
│           │                                        │
│           ▼                                        │
│     Execute Step                                   │
│           │                                        │
│           ▼                                        │
│  [Checkpoint: COMPLETED]                           │
│                                                    │
└────────────────────────────────────────────────────┘
```

**Before Step:** `status = 'EXECUTING'`

- If crash occurs during step, recovery will retry this step

**After Success:** `status = 'COMPLETED'`

- If crash occurs after step, recovery will proceed to next step

### Implementation

```typescript
// Before executing step
const checkpointBeforeExecution = {
  ...context,
  _checkpoint: {
    stepId: nextStep.id,
    timestamp: new Date().toISOString(),
    status: "EXECUTING",
  },
}
await this.executionsRepository.update(executionId, {
  currentStepId: nextStep.id,
  context: checkpointBeforeExecution,
})

// Execute step...

// After successful step
const checkpointAfterSuccess = {
  ...updatedContext,
  _checkpoint: {
    stepId: nextStep.id,
    timestamp: new Date().toISOString(),
    status: "COMPLETED",
  },
}
await this.executionsRepository.updateContext(executionId, checkpointAfterSuccess)
```

---

## Orphan Recovery

### What Are Orphans?

Orphaned executions are those left in `PENDING` or `RUNNING` state after a server crash/restart. Without recovery, they would remain stuck forever.

### Recovery Process

The `ExecutionModule` triggers recovery on startup:

```typescript
@Module({...})
export class ExecutionModule implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    // Delay slightly to ensure all services are ready
    setTimeout(() => {
      this.journeyExecutionService.recoverOrphanedExecutions()
    }, 5000)
  }
}
```

### Recovery Algorithm

```typescript
async recoverOrphanedExecutions(): Promise<void> {
  // 1. Find all executions stuck in active states
  const orphaned = await this.executionsRepository.findByStatus([
    'RUNNING',
    'PENDING'
  ])

  for (const execution of orphaned) {
    // 2. Load full execution with context
    const fullExecution = await this.executionsRepository.findByIdWithDetails(execution.id)

    // 3. Check checkpoint status
    const checkpoint = fullExecution.context._checkpoint

    // 4. Determine where to resume
    let startFromStepId: string | null
    if (checkpoint?.status === 'COMPLETED') {
      // Step finished - start from that step to find next
      startFromStepId = checkpoint.stepId
    } else {
      // Step was interrupted - retry from currentStepId
      startFromStepId = fullExecution.currentStepId
    }

    // 5. Resume processing
    this.processAllSteps(
      execution.id,
      journey.steps,
      fullExecution.context,
      startFromStepId
    )
  }
}
```

### Recovery Scenarios

| Checkpoint Status | CurrentStepId | Recovery Action                     |
| ----------------- | ------------- | ----------------------------------- |
| `EXECUTING`       | `step-2`      | Retry `step-2`                      |
| `COMPLETED`       | `step-2`      | Proceed to next step after `step-2` |
| Missing           | `step-1`      | Retry `step-1`                      |
| Missing           | `null`        | Start from first step               |

---

## Execution State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Create execution

    PENDING --> RUNNING: First step starts
    PENDING --> CANCELLED: User cancels

    RUNNING --> COMPLETED: All steps done
    RUNNING --> FAILED: Step failed (no fallback)
    RUNNING --> PAUSED: User pauses
    RUNNING --> CANCELLED: User cancels
    RUNNING --> TIMED_OUT: Execution timeout

    PAUSED --> RUNNING: User resumes
    PAUSED --> CANCELLED: User cancels

    COMPLETED --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
    TIMED_OUT --> [*]
```

### State Definitions

| State       | Description                     | Can Transition To                               |
| ----------- | ------------------------------- | ----------------------------------------------- |
| `PENDING`   | Created, not yet started        | RUNNING, CANCELLED                              |
| `RUNNING`   | Actively processing steps       | COMPLETED, FAILED, PAUSED, CANCELLED, TIMED_OUT |
| `PAUSED`    | User paused, can resume         | RUNNING, CANCELLED                              |
| `COMPLETED` | All steps finished successfully | (terminal)                                      |
| `FAILED`    | Step failed without recovery    | (terminal)                                      |
| `CANCELLED` | User cancelled                  | (terminal)                                      |
| `TIMED_OUT` | Exceeded time limit             | (terminal)                                      |

---

## Manual Controls

### Pause Execution

```typescript
async pauseExecution(executionId: string, pausedBy?: string): Promise<JourneyExecutionDto> {
  const execution = await this.executionsRepository.findById(executionId)
  if (execution.status !== 'RUNNING') {
    throw new ConflictException('Can only pause RUNNING executions')
  }

  await this.executionsRepository.updateStatus(executionId, 'PAUSED')
  this.eventEmitter.emit('execution.paused', new JourneyExecutionPausedEvent(...))

  return execution
}
```

**Effect:** The processing loop will exit on next iteration check.

### Resume Execution

```typescript
async resumeExecution(executionId: string, resumedBy?: string): Promise<JourneyExecutionDto> {
  const execution = await this.executionsRepository.findByIdWithDetails(executionId)
  if (execution.status !== 'PAUSED') {
    throw new ConflictException('Can only resume PAUSED executions')
  }

  await this.executionsRepository.updateStatus(executionId, 'RUNNING')
  this.eventEmitter.emit('execution.resumed', new JourneyExecutionResumedEvent(...))

  // Resume processing from where we left off
  const journey = await this.journeysRepository.findById(execution.journeyId)
  this.processAllSteps(
    executionId,
    journey.steps,
    execution.context,
    execution.currentStepId  // Resume from last step
  )

  return execution
}
```

### Cancel Execution

```typescript
async cancelExecution(
  executionId: string,
  reason?: string,
  cancelledBy?: string
): Promise<JourneyExecutionDto> {
  const nonCancellable = ['COMPLETED', 'FAILED', 'CANCELLED']
  if (nonCancellable.includes(execution.status)) {
    throw new ConflictException('Cannot cancel terminal execution')
  }

  await this.executionsRepository.updateStatus(executionId, 'CANCELLED', {
    completedAt: new Date(),
    error: reason || 'Cancelled by user',
    errorCode: 'CANCELLED',
  })

  this.eventEmitter.emit('execution.cancelled', new JourneyExecutionCancelledEvent(...))

  return execution
}
```

---

## Key Implementation Details

### 1. Async Processing

The `startExecution` method returns immediately while processing happens asynchronously:

```typescript
// Non-blocking - returns immediately
this.processAllSteps(...).catch(err => this.logger.error(err))

return execution  // Client gets response immediately
```

### 2. TOCTOU Prevention

The database has a partial unique index that prevents race conditions:

```sql
CREATE UNIQUE INDEX unique_active_journey_execution
ON journey_executions (journey_id, application_id)
WHERE deleted_at IS NULL
  AND status IN ('PENDING', 'RUNNING', 'PAUSED');
```

Even if two requests pass the `hasActiveExecution` check simultaneously, only one insert will succeed.

### 3. AbortSignal for Cancellation

Step executors receive an `AbortSignal` to enable cooperative cancellation:

```typescript
const stepContext: StepExecutionContext = {
  // ...
  abortSignal: abortController.signal,
}

// In executor
if (context.abortSignal?.aborted) {
  return this.failure("CANCELLED", "Step was cancelled")
}
```

### 4. Version Consistency

The execution snapshots the journey version at start:

```typescript
const execution = await this.executionsRepository.create({
  journeyVersion: journey.version, // Snapshot
})
```

This ensures that even if the journey definition is modified during execution, the running execution uses the original version.

---

## Related Documents

- [05 - Step Executors](./05-step-executors.md) - How individual steps are executed
- [06 - Branching Logic](./06-branching-logic.md) - How next step is determined
- [07 - Retry & Error Handling](./07-retry-error-handling.md) - Retry mechanisms

---

## Source Files

- `src/journeys/execution/services/journey-execution.service.ts` - Main orchestrator
- `src/journeys/execution/execution.module.ts` - Module with recovery hook
- `src/journeys/execution/listeners/journey-trigger.listener.ts` - Trigger handling

---

_Last updated: December 2024_
