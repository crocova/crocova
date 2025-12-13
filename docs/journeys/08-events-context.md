# Events & Context

> **This document** explains the event system for tracking execution progress and the context management system for data flow between steps.

---

## Table of Contents

- [Event System](#event-system)
  - [Execution Events](#execution-events)
  - [Step Events](#step-events)
  - [Listening to Events](#listening-to-events)
- [Context Management](#context-management)
  - [Context Structure](#context-structure)
  - [Initial Context](#initial-context)
  - [Step Input/Output](#step-inputoutput)
  - [Context Evolution](#context-evolution)
  - [Checkpoint Mechanism](#checkpoint-mechanism)

---

## Event System

The Journeys System uses NestJS EventEmitter for loose coupling. Events are emitted at key lifecycle points and can be listened to for notifications, analytics, or other side effects.

**File:** `src/journeys/execution/events/journey-execution.events.ts`

### Execution Events

Events related to the overall journey execution:

| Event                         | When Emitted                  | Key Data                                    |
| ----------------------------- | ----------------------------- | ------------------------------------------- |
| `journey.execution.started`   | Execution begins              | executionId, journeyId, applicationId       |
| `journey.execution.completed` | All steps finish successfully | executionId, finalContext                   |
| `journey.execution.failed`    | Execution fails               | executionId, error, errorCode, failedStepId |
| `journey.execution.paused`    | User pauses execution         | executionId, pausedBy                       |
| `journey.execution.resumed`   | User resumes execution        | executionId, resumedBy                      |
| `journey.execution.cancelled` | User cancels execution        | executionId, reason, cancelledBy            |

#### Event Classes

```typescript
// Execution Started
class JourneyExecutionStartedEvent {
  static readonly eventName = "journey.execution.started"

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly triggeredBy?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

// Execution Completed
class JourneyExecutionCompletedEvent {
  static readonly eventName = "journey.execution.completed"

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly finalContext: Record<string, unknown>,
    public readonly timestamp: Date = new Date()
  ) {}
}

// Execution Failed
class JourneyExecutionFailedEvent {
  static readonly eventName = "journey.execution.failed"

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly error: string,
    public readonly errorCode: string,
    public readonly failedStepId?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
```

### Step Events

Events related to individual step execution:

| Event                    | When Emitted    | Key Data                               |
| ------------------------ | --------------- | -------------------------------------- |
| `journey.step.started`   | Step begins     | stepExecutionId, stepType, stepName    |
| `journey.step.completed` | Step succeeds   | stepExecutionId, output, durationMs    |
| `journey.step.failed`    | Step fails      | stepExecutionId, error, willRetry      |
| `journey.step.retrying`  | Retry scheduled | stepExecutionId, retryAttempt, delayMs |
| `journey.step.timed_out` | Step times out  | stepExecutionId, timeoutSeconds        |

#### Event Classes

```typescript
// Step Started
class JourneyStepStartedEvent {
  static readonly eventName = "journey.step.started"

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly stepType: string,
    public readonly stepName: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

// Step Completed
class JourneyStepCompletedEvent {
  static readonly eventName = "journey.step.completed"

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly output: Record<string, unknown>,
    public readonly durationMs: number,
    public readonly timestamp: Date = new Date()
  ) {}
}

// Step Failed
class JourneyStepFailedEvent {
  static readonly eventName = "journey.step.failed"

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly error: string,
    public readonly errorCode: string,
    public readonly willRetry: boolean,
    public readonly retryCount: number,
    public readonly timestamp: Date = new Date()
  ) {}
}
```

### Listening to Events

#### Creating a Listener

```typescript
import { Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { JourneyExecutionCompletedEvent, JourneyStepFailedEvent } from "../events"

@Injectable()
export class NotificationListener {
  @OnEvent(JourneyExecutionCompletedEvent.eventName)
  async handleExecutionCompleted(event: JourneyExecutionCompletedEvent) {
    // Send notification to hiring manager
    await this.notificationService.send({
      to: "hiring-manager@company.com",
      subject: `Journey completed for application ${event.applicationId}`,
      body: `Final score: ${event.finalContext.steps["analyze-cv"]?.output?.score}`,
    })
  }

  @OnEvent(JourneyStepFailedEvent.eventName)
  async handleStepFailed(event: JourneyStepFailedEvent) {
    if (!event.willRetry) {
      // Log permanent failure
      this.logger.error("Step permanently failed", {
        stepId: event.stepId,
        error: event.error,
      })
    }
  }
}
```

#### Event Name Constants

For type safety, use the constants:

```typescript
import { JourneyExecutionEventNames } from '../events'

@OnEvent(JourneyExecutionEventNames.EXECUTION_COMPLETED)
handleCompleted(event) { ... }

@OnEvent(JourneyExecutionEventNames.STEP_FAILED)
handleStepFailed(event) { ... }
```

#### Wildcard Listeners

Listen to all journey events:

```typescript
@OnEvent('journey.**')
async handleAnyJourneyEvent(event: any) {
  // Log all journey events for analytics
  await this.analyticsService.track(event)
}

@OnEvent('journey.step.*')
async handleAnyStepEvent(event: any) {
  // Track step metrics
}
```

---

## Context Management

The execution context is the data structure that flows through a journey, accumulating outputs from each step.

**File:** `src/journeys/execution/services/execution-context.service.ts`

### Context Structure

```typescript
{
  // Trigger information
  trigger: {
    source: "APPLICATION_RECEIVED",
    triggeredAt: "2024-01-15T10:30:00Z",
    // ... custom trigger data
  },

  // Application being processed
  application: {
    id: "app-123",
    applicantId: "user-456",
    jobPostingId: "job-789",
    organizationId: "org-abc",
    status: "PENDING",
    resumeUrl: "https://...",
    formResponses: { ... },
  },

  // Accumulated step outputs
  steps: {
    "step-id-1": {
      name: "Analyze CV",
      completedAt: "2024-01-15T10:30:05Z",
      output: {
        score: 85,
        passed: true,
        summary: "..."
      }
    },
    "step-id-2": {
      name: "Schedule Interview",
      completedAt: "2024-01-15T10:30:10Z",
      output: {
        interviewId: "int-123",
        scheduledAt: "2024-01-20T14:00:00Z"
      }
    }
  },

  // Convenient access to last step output
  lastStepOutput: {
    interviewId: "int-123",
    scheduledAt: "2024-01-20T14:00:00Z"
  },

  // Checkpoint for recovery (internal)
  _checkpoint: {
    stepId: "step-id-2",
    status: "COMPLETED",
    timestamp: "2024-01-15T10:30:10Z"
  }
}
```

### Initial Context

Created when execution starts:

```typescript
createInitialContext(triggerData, applicationData): Record<string, unknown> {
  return {
    trigger: {
      ...triggerData,
      triggeredAt: new Date().toISOString(),
    },
    application: {
      id: applicationData.id,
      applicantId: applicationData.applicantId,
      jobPostingId: applicationData.jobPostingId,
      organizationId: applicationData.organizationId,
      status: applicationData.status,
      resumeUrl: applicationData.resumeUrl,
      formResponses: applicationData.formResponses,
    },
    steps: {},
  }
}
```

### Step Input/Output

#### What Steps Receive

Each step receives an `input` object:

```typescript
// First step
{
  trigger: { source: "APPLICATION_RECEIVED", triggeredAt: "..." },
  application: { id: "...", resumeUrl: "...", ... }
}

// Subsequent steps
{
  trigger: { ... },
  application: { ... },
  previousStep: {
    id: "step-id-1",
    output: { score: 85, passed: true }
  },
  // Flattened for convenience
  score: 85,
  passed: true
}
```

#### What Steps Return

Steps return output that gets merged into context:

```typescript
// In executor
return this.success({
  score: 85,
  passed: true,
  summary: "Strong candidate",
})
```

#### How Output Is Merged

```typescript
mergeStepOutput(currentContext, stepId, stepName, output): Record<string, unknown> {
  return {
    ...currentContext,
    steps: {
      ...currentContext.steps,
      [stepId]: {
        name: stepName,
        completedAt: new Date().toISOString(),
        output,
      },
    },
    lastStepOutput: output,
  }
}
```

### Context Evolution

Example of how context grows through a journey:

```
┌─────────────────────────────────────────────────────────────┐
│ Initial Context                                             │
├─────────────────────────────────────────────────────────────┤
│ trigger: { source: "APPLICATION_RECEIVED" }                 │
│ application: { id: "app-123", resumeUrl: "..." }            │
│ steps: {}                                                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ After "Analyze CV" Step                                     │
├─────────────────────────────────────────────────────────────┤
│ trigger: { ... }                                            │
│ application: { ... }                                        │
│ steps: {                                                    │
│   "step-1": {                                               │
│     name: "Analyze CV",                                     │
│     output: { score: 85, passed: true }                     │
│   }                                                         │
│ }                                                           │
│ lastStepOutput: { score: 85, passed: true }                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ After "Schedule Interview" Step                             │
├─────────────────────────────────────────────────────────────┤
│ trigger: { ... }                                            │
│ application: { ... }                                        │
│ steps: {                                                    │
│   "step-1": { name: "Analyze CV", output: { score: 85 } }   │
│   "step-2": {                                               │
│     name: "Schedule Interview",                             │
│     output: { interviewId: "int-123" }                      │
│   }                                                         │
│ }                                                           │
│ lastStepOutput: { interviewId: "int-123" }                  │
└─────────────────────────────────────────────────────────────┘
```

### Checkpoint Mechanism

Checkpoints enable crash recovery by saving state before/after each step:

```typescript
// Before step execution
{
  ...context,
  _checkpoint: {
    stepId: "step-2",
    status: "EXECUTING",
    timestamp: "2024-01-15T10:30:05Z"
  }
}

// After step success
{
  ...context,
  _checkpoint: {
    stepId: "step-2",
    status: "COMPLETED",
    timestamp: "2024-01-15T10:30:10Z"
  }
}
```

**Recovery Behavior:**

- `status: "EXECUTING"` → Retry this step
- `status: "COMPLETED"` → Proceed to next step

### Accessing Context Values

Use dot notation for nested values:

```typescript
// Get specific value
const score = contextService.getValueByPath(context, "steps.step-1.output.score")
// Returns: 85

// Check if candidate passed
const passed = contextService.getValueByPath(context, "steps.step-1.output.passed")
// Returns: true
```

---

## MVP Limitations

The event system uses NestJS EventEmitter with known limitations:

| Limitation           | Impact                        | Future Solution            |
| -------------------- | ----------------------------- | -------------------------- |
| In-memory only       | Events lost on crash          | Bull/Redis queues          |
| Single instance      | No horizontal scaling         | Distributed message broker |
| No persistence       | Cannot replay events          | Event sourcing             |
| No dead-letter queue | Failed handlers → lost events | Redis with DLQ             |

See `docs/JOURNEY_EXECUTION_ENGINE_ISSUES.md` for production migration plan.

---

## Related Documents

- [04 - Execution Engine](./04-execution-engine.md) - How events are emitted
- [07 - Retry & Error Handling](./07-retry-error-handling.md) - Error events
- [02 - Data Model](./02-data-model.md) - JourneyEvent audit entity

---

## Source Files

- `src/journeys/execution/events/journey-execution.events.ts` - Event definitions
- `src/journeys/execution/services/execution-context.service.ts` - Context management
- `src/journeys/execution/listeners/` - Event listeners

---

_Last updated: December 2024_
