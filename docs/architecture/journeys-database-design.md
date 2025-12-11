# Journey System Database Design

> **Architecture Decision Record (ADR)**
> **Status:** Approved
> **Date:** 2024-12-11
> **Authors:** Engineering Team

---

## Table of Contents

1. [Overview](#overview)
2. [Design Decisions](#design-decisions)
3. [System Architecture](#system-architecture)
4. [Database Schema](#database-schema)
5. [SOLID Principles Compliance](#solid-principles-compliance)
6. [NestJS EventEmitter Integration](#nestjs-eventemitter-integration)
7. [Extensibility Guidelines](#extensibility-guidelines)
8. [Query Patterns](#query-patterns)

---

## Overview

The Journey System is an extensible workflow automation engine for candidate screening processes. It enables organizations to define automated sequences of steps (AI screening, interviews, notifications) that execute when specific events occur (e.g., new application received).

### Core Concepts

| Concept          | Description                                                           |
| ---------------- | --------------------------------------------------------------------- |
| **Journey**      | A workflow definition containing trigger conditions and ordered steps |
| **Step**         | A single action in the workflow (AI screen, interview, notification)  |
| **Execution**    | A runtime instance of a journey for a specific application            |
| **Notification** | An action triggered at specific points (email, Slack, Linear)         |

### Business Requirements

1. Trigger journeys when applications are created or status changes
2. Execute AI-powered screening steps (CV analysis, voice/video interviews)
3. Send notifications at various points in the workflow
4. Track execution progress and results for analytics
5. Support future branching and conditional logic

---

## Design Decisions

### 1. Step Ordering: Fractional Indexing

**Decision:** Use string-based fractional indexing for step ordering.

**Rationale:**

- O(1) insertions without updating other rows
- No gaps to manage (unlike integer with gaps)
- No complex recursive queries (unlike linked lists)
- Used by Figma, Linear, and other modern apps

**Implementation:**

```typescript
import { generateKeyBetween } from "fractional-indexing"

// Insert between "a0" and "b0"
const newIndex = generateKeyBetween("a0", "b0") // Returns "aV"

// Insert at start
const firstIndex = generateKeyBetween(null, "a0") // Returns "Zz"

// Insert at end
const lastIndex = generateKeyBetween("z0", null) // Returns "z0V"
```

**Alternatives Considered:**

| Approach             | Insert       | Query    | Updates on Reorder |
| -------------------- | ------------ | -------- | ------------------ |
| Integer order        | O(n)         | O(1)     | N rows             |
| Linked list          | O(1)         | O(n)     | 2 rows             |
| **Fractional index** | **O(1)**     | **O(1)** | **0 rows**         |
| Integer with gaps    | O(1) usually | O(1)     | 0 until exhausted  |

---

### 2. Polymorphic Configuration: Json Fields

**Decision:** Store type-specific configurations as Json fields with enum discriminators.

**Rationale:**

- Enables adding new step/trigger/notification types without schema migrations
- Follows Open/Closed Principle (SOLID)
- Matches existing codebase patterns (e.g., `jobPosting.customFields`)
- Type safety enforced at application layer with Zod/class-validator

**Example:**

```prisma
model JourneyStep {
  type   JourneyStepType  // Discriminator enum
  config Json             // Type-specific configuration
}
```

```typescript
// ANALYZE_CV config
{ scoreThreshold: 70, criteria: ["experience", "skills"] }

// AI_SCREEN_CALL config
{ duration: 15, questions: [...], language: "en" }
```

---

### 3. Execution Isolation: Version Snapshots

**Decision:** Snapshot journey version when execution starts.

**Rationale:**

- Allows safe journey edits while executions are in progress
- Enables audit compliance (know exactly what configuration ran)
- Supports execution replay with original settings

**Implementation:**

```prisma
model JourneyExecution {
  journeyVersion Int  // Captured at execution start
}
```

---

### 4. Re-execution Policy: One Per Application

**Decision:** Prevent duplicate executions of the same journey for the same application.

**Rationale:**

- Prevents accidental double-processing
- Clear audit trail per application
- Can be relaxed in future if needed

**Implementation:**

```prisma
@@unique([journeyId, applicationId, deletedAt])
```

---

### 5. Future Branching: Basic Structure Now

**Decision:** Include branching fields but implement linear flow initially.

**Rationale:**

- Prepares schema for conditional logic without premature complexity
- Avoids schema migration when branching is implemented
- Current linear flow uses `orderIndex`, branching will use `nextStepId`

**Fields:**

```prisma
nextStepId      String?  // Override linear flow
onFailureStepId String?  // Branch on failure
```

---

## System Architecture

### Component Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           JOURNEY SYSTEM                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────────────┐     │
│  │  Journey     │     │  Journey     │     │  Journey             │     │
│  │  Definition  │────▶│  Execution   │────▶│  Step Execution      │     │
│  │  (Prisma)    │     │  Service     │     │  Service             │     │
│  └──────────────┘     └──────────────┘     └──────────────────────┘     │
│         │                    │                       │                   │
│         │                    │                       │                   │
│         ▼                    ▼                       ▼                   │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────────────┐     │
│  │  Journey     │     │  Event       │     │  Step Executors      │     │
│  │  Repository  │     │  Emitter     │     │  (Strategy Pattern)  │     │
│  └──────────────┘     └──────────────┘     └──────────────────────┘     │
│                              │                       │                   │
│                              │                       │                   │
│         ┌────────────────────┴───────────────────────┘                  │
│         │                                                                │
│         ▼                                                                │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    NOTIFICATION SERVICE                           │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐             │   │
│  │  │  Email  │  │  Slack  │  │  Linear │  │  Future │             │   │
│  │  │ Channel │  │ Channel │  │ Channel │  │ Channels│             │   │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘             │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Event Flow

```
ApplicationsService.create()
  │
  ├──emit('application.created')────────────────────────┐
  │                                                      │
  │                                                      ▼
  │                                         ┌─────────────────────────┐
  │                                         │ JourneyTriggerListener  │
  │                                         │                         │
  │                                         │ @OnEvent('application.  │
  │                                         │   created')             │
  │                                         └───────────┬─────────────┘
  │                                                     │
  │                                                     ▼
  │                                         ┌─────────────────────────┐
  │                                         │ Find ACTIVE journeys    │
  │                                         │ with matching trigger   │
  │                                         └───────────┬─────────────┘
  │                                                     │
  │                                                     ▼
  │                                         ┌─────────────────────────┐
  │                                         │ JourneyExecutionService │
  │                                         │                         │
  │                                         │ createAndStart()        │
  │                                         └───────────┬─────────────┘
  │                                                     │
  │                                                     ▼
  │                                         ┌─────────────────────────┐
  │                                         │ Execute steps in order  │
  │                                         │ using Strategy pattern  │
  │                                         └─────────────────────────┘
```

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────────────┐
│  Organization   │       │         Journey         │
│─────────────────│       │─────────────────────────│
│ id              │◀──────│ organizationId          │
│ ...             │       │ name                    │
└─────────────────┘       │ status                  │
                          │ triggerType             │
                          │ triggerConfig (Json)    │
                          │ version                 │
                          └───────────┬─────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        │                             │                             │
        ▼                             ▼                             ▼
┌───────────────────┐   ┌─────────────────────────┐   ┌─────────────────────┐
│ JourneyJobPosting │   │      JourneyStep        │   │ JourneyTrigger-     │
│───────────────────│   │─────────────────────────│   │ Notification        │
│ journeyId         │   │ journeyId               │   │─────────────────────│
│ jobPostingId      │   │ name                    │   │ journeyId           │
└───────────────────┘   │ type                    │   │ channel             │
                        │ config (Json)           │   │ config (Json)       │
                        │ orderIndex (fractional) │   └─────────────────────┘
                        │ nextStepId (future)     │
                        │ onFailureStepId (future)│
                        └───────────┬─────────────┘
                                    │
                                    ▼
                        ┌─────────────────────────┐
                        │ JourneyStepNotification │
                        │─────────────────────────│
                        │ stepId                  │
                        │ channel                 │
                        │ triggerOn               │
                        │ config (Json)           │
                        └─────────────────────────┘


┌─────────────────────────┐       ┌─────────────────────────┐
│    JourneyExecution     │       │   JourneyStepExecution  │
│─────────────────────────│       │─────────────────────────│
│ journeyId               │       │ executionId             │
│ applicationId           │◀──────│ stepId                  │
│ organizationId          │       │ status                  │
│ status                  │       │ input (Json)            │
│ journeyVersion          │       │ output (Json)           │
│ currentStepId           │       │ error                   │
│ context (Json)          │       │ durationMs              │
└─────────────────────────┘       └─────────────────────────┘


┌─────────────────────────┐
│      JourneyEvent       │
│─────────────────────────│
│ action                  │
│ journeyId               │
│ executionId             │
│ stepId                  │
│ organizationId          │
│ userId                  │
│ metadata (Json)         │
└─────────────────────────┘
```

### Enums

```prisma
// Journey lifecycle status
enum JourneyStatus {
  DRAFT      // Being edited, not triggerable
  ACTIVE     // Running, will trigger on events
  PAUSED     // Temporarily stopped
  ARCHIVED   // Soft-archived
}

// Trigger event types
enum JourneyTriggerType {
  APPLICATION_RECEIVED         // New application submitted
  APPLICATION_STATUS_CHANGED   // Application status changes
  MANUAL                       // Manually triggered
  // Future: SCHEDULED, WEBHOOK_RECEIVED
}

// Step types (extensible)
enum JourneyStepType {
  ANALYZE_CV              // AI resume analysis
  AI_SCREEN_CALL          // AI voice screening
  AI_SCREEN_VIDEO         // AI video interview
  HIRING_MANAGER_SCREEN   // Human interview
  END                     // Terminal step
  // Future: SEND_EMAIL, WAIT_DELAY, CONDITIONAL_BRANCH, WEBHOOK
}

// Notification channels
enum JourneyNotificationChannel {
  EMAIL
  SLACK
  LINEAR
  // Future: WHATSAPP, SMS
}

// When to fire notifications
enum NotificationTriggerCondition {
  ON_SUCCESS
  ON_FAILURE
  ALWAYS
}

// Execution status
enum JourneyExecutionStatus {
  PENDING      // Queued
  RUNNING      // In progress
  PAUSED       // Manually paused
  COMPLETED    // Success
  FAILED       // Error
  CANCELLED    // Manually cancelled
  TIMED_OUT    // Exceeded time limit
}

// Step execution status
enum JourneyStepExecutionStatus {
  PENDING      // Not started
  RUNNING      // In progress
  WAITING      // Awaiting external action
  COMPLETED    // Success
  FAILED       // Error
  SKIPPED      // Conditional skip
  CANCELLED    // Cancelled
  TIMED_OUT    // Exceeded time limit
}

// Audit event actions
enum JourneyEventAction {
  // Journey lifecycle
  JOURNEY_CREATED
  JOURNEY_UPDATED
  JOURNEY_ACTIVATED
  JOURNEY_PAUSED
  JOURNEY_ARCHIVED
  JOURNEY_DELETED
  // Step management
  STEP_ADDED
  STEP_UPDATED
  STEP_REMOVED
  STEP_REORDERED
  // Notification management
  NOTIFICATION_ADDED
  NOTIFICATION_UPDATED
  NOTIFICATION_REMOVED
  // Execution events
  EXECUTION_STARTED
  EXECUTION_COMPLETED
  EXECUTION_FAILED
  EXECUTION_CANCELLED
  // Step execution events
  STEP_EXECUTION_STARTED
  STEP_EXECUTION_COMPLETED
  STEP_EXECUTION_FAILED
  STEP_EXECUTION_RETRIED
  // Notification events
  NOTIFICATION_SENT
  NOTIFICATION_FAILED
}
```

### Models Summary

| Model                        | Purpose                     | Key Fields                                        |
| ---------------------------- | --------------------------- | ------------------------------------------------- |
| `Journey`                    | Workflow definition         | name, status, triggerType, triggerConfig, version |
| `JourneyStep`                | Individual step             | name, type, config, orderIndex                    |
| `JourneyJobPosting`          | Trigger scope               | journeyId, jobPostingId                           |
| `JourneyStepNotification`    | Step-level notifications    | stepId, channel, triggerOn, config                |
| `JourneyTriggerNotification` | Journey-level notifications | journeyId, channel, config                        |
| `JourneyExecution`           | Runtime instance            | journeyId, applicationId, status, journeyVersion  |
| `JourneyStepExecution`       | Step progress               | executionId, stepId, status, input, output        |
| `JourneyEvent`               | Audit trail                 | action, journeyId, executionId, metadata          |

---

## SOLID Principles Compliance

### Single Responsibility Principle (SRP)

Each model has a single, well-defined purpose:

| Model                  | Responsibility                        |
| ---------------------- | ------------------------------------- |
| `Journey`              | Workflow definition and configuration |
| `JourneyStep`          | Step definition and ordering          |
| `JourneyExecution`     | Runtime state and progress            |
| `JourneyStepExecution` | Individual step results               |
| `JourneyEvent`         | Audit logging                         |

### Open/Closed Principle (OCP)

The system is open for extension but closed for modification:

- **New step types:** Add enum value + config interface, no schema change
- **New triggers:** Add enum value + config interface, no schema change
- **New notifications:** Add enum value + config interface, no schema change

### Liskov Substitution Principle (LSP)

All step types implement the same interface:

```typescript
interface StepExecutor {
  execute(config: Json, input: Json): Promise<Json>;
}

// All step executors share this interface
class AnalyzeCVExecutor implements StepExecutor { ... }
class AIScreenCallExecutor implements StepExecutor { ... }
class AIScreenVideoExecutor implements StepExecutor { ... }
```

### Interface Segregation Principle (ISP)

Concerns are separated into focused models:

- Notifications are separate from steps
- Executions are separate from definitions
- Events are separate from both

### Dependency Inversion Principle (DIP)

High-level modules depend on abstractions:

- Step types are abstract enums
- Configurations are abstract Json
- Concrete implementations at runtime

---

## NestJS EventEmitter Integration

### Installation

```bash
pnpm add @nestjs/event-emitter
```

### Module Configuration

```typescript
// app.module.ts
import { EventEmitterModule } from "@nestjs/event-emitter"

@Module({
  imports: [
    EventEmitterModule.forRoot({
      wildcard: false,
      delimiter: ".",
      maxListeners: 20,
      verboseMemoryLeak: true,
    }),
  ],
})
export class AppModule {}
```

### Event Classes

```typescript
// events/application-created.event.ts
export class ApplicationCreatedEvent {
  constructor(
    public readonly applicationId: string,
    public readonly jobPostingId: string,
    public readonly organizationId: string,
    public readonly applicantId: string
  ) {}
}

// events/application-status-changed.event.ts
export class ApplicationStatusChangedEvent {
  constructor(
    public readonly applicationId: string,
    public readonly jobPostingId: string,
    public readonly organizationId: string,
    public readonly oldStatus: ApplicationStatus,
    public readonly newStatus: ApplicationStatus,
    public readonly changedByUserId?: string
  ) {}
}
```

### Event Emission

```typescript
// applications.service.ts
@Injectable()
export class ApplicationsService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async create(data: CreateApplicationDto): Promise<ApplicationDto> {
    const application = await this.repository.create(data)

    // Emit event after successful creation
    this.eventEmitter.emit(
      "application.created",
      new ApplicationCreatedEvent(
        application.id,
        application.jobPostingId,
        application.organizationId,
        application.applicantId
      )
    )

    return application
  }
}
```

### Event Listener

```typescript
// journey-trigger.listener.ts
@Injectable()
export class JourneyTriggerListener {
  constructor(
    private readonly journeyExecutionService: JourneyExecutionService,
    private readonly journeysRepository: JourneysRepository
  ) {}

  @OnEvent("application.created")
  async handleApplicationCreated(event: ApplicationCreatedEvent) {
    const journeys = await this.journeysRepository.findTriggerable({
      organizationId: event.organizationId,
      triggerType: "APPLICATION_RECEIVED",
      status: "ACTIVE",
      jobPostingId: event.jobPostingId,
    })

    for (const journey of journeys) {
      const config = journey.triggerConfig as TriggerConfigApplicationReceived

      if (config.allJobPostings || config.jobPostingIds?.includes(event.jobPostingId)) {
        await this.journeyExecutionService.createAndStart({
          journeyId: journey.id,
          applicationId: event.applicationId,
          organizationId: event.organizationId,
          triggeredBy: "system",
          triggerEvent: event,
        })
      }
    }
  }
}
```

---

## Extensibility Guidelines

### Adding a New Step Type

1. **Add enum value:**

```prisma
enum JourneyStepType {
  // ... existing
  SEND_EMAIL  // New type
}
```

2. **Define config interface:**

```typescript
interface SendEmailStepConfig {
  templateId: string
  recipient: "APPLICANT" | "HIRING_MANAGER" | "CUSTOM"
  customEmail?: string
  delayMinutes?: number
}
```

3. **Create executor:**

```typescript
@Injectable()
export class SendEmailExecutor implements StepExecutor {
  async execute(config: SendEmailStepConfig, input: Json): Promise<Json> {
    // Implementation
  }
}
```

4. **Register in strategy:**

```typescript
this.executors.set("SEND_EMAIL", new SendEmailExecutor())
```

**No database migration required!**

### Adding a New Trigger Type

1. **Add enum value:**

```prisma
enum JourneyTriggerType {
  // ... existing
  SCHEDULED  // New type
}
```

2. **Define config interface:**

```typescript
interface ScheduledTriggerConfig {
  cronExpression: string
  timezone: string
}
```

3. **Create listener:**

```typescript
@Cron('* * * * *')
async handleScheduledTriggers() {
  const journeys = await this.findScheduledJourneys();
  // ...
}
```

### Adding Conditional Branching (Future)

The schema already includes `nextStepId` and `onFailureStepId`. To enable:

1. **Add step type:**

```prisma
enum JourneyStepType {
  // ... existing
  CONDITIONAL_BRANCH
}
```

2. **Define config:**

```typescript
interface ConditionalBranchConfig {
  conditions: Array<{
    field: string
    operator: "eq" | "gt" | "lt" | "contains"
    value: unknown
    nextStepId: string
  }>
  defaultNextStepId: string
}
```

3. **Update execution logic:**

```typescript
// Instead of using orderIndex
const nextStepId = this.evaluateConditions(step.config, result)
```

---

## Query Patterns

### Find Triggerable Journeys

```typescript
async findTriggerable(params: {
  organizationId: string;
  triggerType: JourneyTriggerType;
  status: JourneyStatus;
  jobPostingId?: string;
}) {
  return this.prisma.journey.findMany({
    where: {
      organizationId: params.organizationId,
      triggerType: params.triggerType,
      status: params.status,
      deletedAt: null,
      OR: params.jobPostingId ? [
        { jobPostings: { some: { jobPostingId: params.jobPostingId } } },
      ] : undefined,
    },
    include: {
      steps: {
        where: { deletedAt: null },
        orderBy: { orderIndex: 'asc' },
      },
      triggerNotifications: {
        where: { deletedAt: null, isEnabled: true },
      },
    },
  });
}
```

### Get Journey with Full Structure

```typescript
async findByIdWithDetails(journeyId: string) {
  return this.prisma.journey.findUnique({
    where: { id: journeyId },
    include: {
      steps: {
        where: { deletedAt: null },
        orderBy: { orderIndex: 'asc' },
        include: {
          notifications: { where: { deletedAt: null } },
        },
      },
      triggerNotifications: { where: { deletedAt: null } },
      jobPostings: {
        include: {
          jobPosting: { select: { id: true, title: true } },
        },
      },
    },
  });
}
```

### Get Execution Progress

```typescript
async getExecutionWithProgress(executionId: string) {
  return this.prisma.journeyExecution.findUnique({
    where: { id: executionId },
    include: {
      journey: {
        select: { name: true, status: true },
      },
      stepExecutions: {
        orderBy: { createdAt: 'asc' },
        include: {
          step: { select: { name: true, type: true } },
        },
      },
    },
  });
}
```

---

## References

- [NestJS Events Documentation](https://docs.nestjs.com/techniques/events)
- [Workflow Engine Database Design](https://exceptionnotfound.net/designing-a-workflow-engine-database-part-8-complete-schema-and-shortcomings/)
- [Fractional Indexing](https://www.figma.com/blog/realtime-editing-of-ordered-sequences/)
- [Polymorphic Associations in SQL](https://www.dolthub.com/blog/2024-06-25-polymorphic-associations/)
