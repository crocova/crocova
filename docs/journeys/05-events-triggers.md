# Events & Triggers

## Domain Events (External Triggers)

These events originate from other parts of the application and can start journeys.

### ApplicationCreatedEvent

Fired when a new job application is submitted.

```typescript
class ApplicationCreatedEvent {
  applicationId: string
  jobPostingId: string
  organizationId: string
}
```

**Triggers:** Journeys with `triggerType: APPLICATION_RECEIVED`

**Listener:** `JourneyTriggerListener.handleApplicationCreated()`

**Behavior:**

1. Find active journeys matching trigger type
2. Filter by job posting (if journey is scoped)
3. Start execution for each matching journey

---

## Trigger Types

### APPLICATION_RECEIVED

Triggers when a new application is submitted.

**Config:**

```typescript
interface TriggerConfigApplicationReceived {
  allJobPostings: boolean // If true, triggers for all job postings
}
// Note: Job posting associations are stored in JourneyJobPosting junction table,
// not in triggerConfig. The API accepts jobPostingIds[] which are persisted as
// rows in the junction table to maintain a proper many-to-many relationship.
```

**Matching Logic:**

- If no job postings linked → triggers for any job posting
- If job postings linked (via junction table) → triggers only for those jobs

### APPLICATION_STATUS_CHANGED

Triggers when an application status changes.

**Config:**

```typescript
interface TriggerConfigStatusChanged {
  statusFrom?: ApplicationStatus // Previous status (optional)
  statusTo?: ApplicationStatus // New status (optional)
}
```

**Status Values:**

- `PENDING`, `REVIEWING`, `INTERVIEW`, `OFFERED`, `REJECTED`, `HIRED`, `WITHDRAWN`

### MANUAL

Started explicitly via API call.

**Config:** None required

**API:** `POST /organizations/{orgId}/journeys/{journeyId}/execute`

---

## Internal Execution Events

These events orchestrate the execution flow within the system.

### JourneyExecutionStartedEvent

```typescript
class JourneyExecutionStartedEvent {
  static eventName = "journey.execution.started"
  executionId: string
  journeyId: string
  applicationId: string
  timestamp: Date
}
```

**Emitted by:** `JourneyExecutionService.startExecution()`

### ExecuteStepEvent

```typescript
class ExecuteStepEvent {
  static eventName = "journey.execution.execute_step"
  executionId: string
  stepId: string
  steps: JourneyStep[] // All steps for reference
  context: Record<string, unknown>
}
```

**Emitted by:**

- `JourneyExecutionService.startExecution()` (first step)
- `StepCompletedListener` (subsequent steps)

**Handled by:** `StepExecutionListener`

### JourneyStepCompletedEvent

```typescript
class JourneyStepCompletedEvent {
  static eventName = "journey.step.completed"
  stepExecutionId: string
  executionId: string
  stepId: string
  output: Record<string, unknown>
  durationMs: number
}
```

**Emitted by:** `StepExecutionService` after successful execution

**Handled by:** `StepCompletedListener` → determines next step

### JourneyStepFailedEvent

```typescript
class JourneyStepFailedEvent {
  static eventName = "journey.step.failed"
  stepExecutionId: string
  executionId: string
  stepId: string
  error: string
  errorCode: string
  willRetry: boolean
  retryCount: number
}
```

**Emitted by:** `StepExecutionService` after failed execution

**Handled by:** `StepFailedListener` → retry or fail journey

### JourneyStepRetryingEvent

```typescript
class JourneyStepRetryingEvent {
  static eventName = "journey.step.retrying"
  stepExecutionId: string
  executionId: string
  stepId: string
  retryAttempt: number
  maxRetries: number
  delayMs: number
}
```

**Emitted by:** `StepFailedListener` when scheduling retry

### JourneyStepTimedOutEvent

```typescript
class JourneyStepTimedOutEvent {
  static eventName = "journey.step.timed_out"
  stepExecutionId: string
  executionId: string
  stepId: string
  timeoutSeconds: number
}
```

**Emitted by:** `StepExecutionService` when step exceeds timeout

---

## Event Listeners

| Listener                       | Events Handled              | Responsibility        |
| ------------------------------ | --------------------------- | --------------------- |
| `JourneyTriggerListener`       | Domain events               | Start journeys        |
| `StepExecutionListener`        | `ExecuteStepEvent`          | Execute steps         |
| `StepCompletedListener`        | `JourneyStepCompletedEvent` | Progress to next step |
| `StepFailedListener`           | `JourneyStepFailedEvent`    | Handle failures       |
| `StepRetryListener`            | `JourneyStepRetryingEvent`  | Schedule retries      |
| `StepTimeoutListener`          | `JourneyStepTimedOutEvent`  | Handle timeouts       |
| `NotificationDispatchListener` | Step events                 | Send notifications    |

---

## Event Flow Example

```
ApplicationCreatedEvent
         │
         ▼
JourneyTriggerListener
         │
         ├─► Find matching journeys
         │
         ▼
JourneyExecutionService.startExecution()
         │
         ├─► Create JourneyExecution
         │
         ▼
Emit ExecuteStepEvent(step1)
         │
         ▼
StepExecutionListener
         │
         ├─► executor.execute()
         │
         ▼
Emit JourneyStepCompletedEvent
         │
         ▼
StepCompletedListener
         │
         ├─► Find next step
         │
         ▼
Emit ExecuteStepEvent(step2)
         │
         ... repeat until END step ...
         │
         ▼
JourneyExecutionService.completeExecution()
```

---

## Source Files

- **Events**: `apps/api/src/journeys/execution/events/`
- **Listeners**: `apps/api/src/journeys/execution/listeners/`
- **Domain Events**: `apps/api/src/journeys/execution/events/domain-events.ts`
