# Data Model

> **This document** describes the database entities, relationships, and constraints that power the Journeys System.

---

## Table of Contents

- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Core Entities](#core-entities)
  - [Journey](#journey)
  - [JourneyStep](#journeystep)
  - [JourneyExecution](#journeyexecution)
  - [JourneyStepExecution](#journeystepexecution)
  - [JourneyEvent](#journeyevent)
- [Supporting Entities](#supporting-entities)
  - [JourneyJobPosting](#journeyjobposting)
  - [JourneyStepNotification](#journeystepnotification)
  - [JourneyTriggerNotification](#journeytriggernotification)
- [Enums](#enums)
- [Database Constraints](#database-constraints)
- [Polymorphic Configuration](#polymorphic-configuration)

---

## Entity Relationship Diagram

```mermaid
erDiagram
    Organization ||--o{ Journey : "has many"
    Journey ||--o{ JourneyStep : "has many"
    Journey ||--o{ JourneyExecution : "has many"
    Journey ||--o{ JourneyJobPosting : "scoped to"
    Journey ||--o{ JourneyTriggerNotification : "notifies on"
    Journey ||--o{ JourneyEvent : "audits"

    JourneyStep ||--o{ JourneyStepNotification : "notifies on"
    JourneyStep ||--o{ JourneyStepExecution : "executed as"

    JourneyExecution ||--o{ JourneyStepExecution : "contains"
    JourneyExecution }o--|| Application : "processes"

    JourneyJobPosting }o--|| JobPosting : "links to"

    User ||--o{ Journey : "creates"
    User ||--o{ JourneyExecution : "triggers"
    User ||--o{ JourneyEvent : "performs"

    Journey {
        string id PK
        string organizationId FK
        string name
        string description
        JourneyStatus status
        JourneyTriggerType triggerType
        json triggerConfig
        int version
        datetime createdAt
        datetime deletedAt
    }

    JourneyStep {
        string id PK
        string journeyId FK
        string name
        JourneyStepType type
        boolean isEnabled
        json config
        string orderIndex
        int timeoutSeconds
        int maxRetries
        string nextStepId
        string onFailureStepId
    }

    JourneyExecution {
        string id PK
        string journeyId FK
        string applicationId FK
        JourneyExecutionStatus status
        string currentStepId
        int journeyVersion
        datetime startedAt
        datetime completedAt
        string error
        json context
    }

    JourneyStepExecution {
        string id PK
        string executionId FK
        string stepId FK
        JourneyStepExecutionStatus status
        json input
        json output
        string error
        int retryCount
        int durationMs
    }
```

---

## Core Entities

### Journey

The **Journey** is the central entity - a reusable workflow template.

**Table:** `journeys`

| Field            | Type                 | Description                                       |
| ---------------- | -------------------- | ------------------------------------------------- |
| `id`             | `uuid(7)`            | Primary key (UUIDv7 for time-ordering)            |
| `organizationId` | `string`             | FK to organization that owns this journey         |
| `name`           | `string`             | Human-readable name (unique per org)              |
| `description`    | `text`               | Optional detailed description                     |
| `status`         | `JourneyStatus`      | Lifecycle state (DRAFT, ACTIVE, PAUSED, ARCHIVED) |
| `triggerType`    | `JourneyTriggerType` | What event starts the journey                     |
| `triggerConfig`  | `json`               | Trigger-specific configuration                    |
| `version`        | `int`                | Incremented on each change                        |
| `createdById`    | `string`             | FK to user who created                            |
| `updatedById`    | `string?`            | FK to user who last updated                       |
| `createdAt`      | `datetime`           | Creation timestamp                                |
| `updatedAt`      | `datetime`           | Last update timestamp                             |
| `deletedAt`      | `datetime?`          | Soft-delete timestamp                             |

**Indexes:**

- `@@unique([organizationId, name, deletedAt])` - Unique names per org (soft-delete aware)
- `@@index([organizationId, status])` - Filter by org and status
- `@@index([organizationId, triggerType])` - Find journeys by trigger
- `@@index([status, triggerType])` - Find active journeys by trigger

**Source:** `prisma/schema.prisma:954-996`

---

### JourneyStep

A **JourneyStep** represents a single action within a journey.

**Table:** `journey_steps`

| Field             | Type              | Description                                |
| ----------------- | ----------------- | ------------------------------------------ |
| `id`              | `uuid(7)`         | Primary key                                |
| `journeyId`       | `string`          | FK to parent journey                       |
| `name`            | `string`          | Human-readable step name                   |
| `type`            | `JourneyStepType` | What action to perform                     |
| `isEnabled`       | `boolean`         | Whether step executes (default: true)      |
| `config`          | `json`            | Step-type-specific configuration           |
| `orderIndex`      | `string`          | Fractional index for ordering              |
| `timeoutSeconds`  | `int?`            | Max execution time (null = default)        |
| `maxRetries`      | `int`             | Max retry attempts (default: 0)            |
| `retryDelayMs`    | `int`             | Base delay between retries (default: 1000) |
| `nextStepId`      | `string?`         | Override next step on success              |
| `onFailureStepId` | `string?`         | Override next step on failure              |
| `createdAt`       | `datetime`        | Creation timestamp                         |
| `updatedAt`       | `datetime`        | Last update timestamp                      |
| `deletedAt`       | `datetime?`       | Soft-delete timestamp                      |

**Key Concepts:**

1. **Fractional Indexing:** The `orderIndex` field uses lexicographic strings (e.g., "a0", "a1", "aV") instead of integers. This allows O(1) insertions. See [03-fractional-indexing.md](./03-fractional-indexing.md).

2. **Branching:** Steps can override the natural order:
   - `nextStepId`: Jump to specific step on success
   - `onFailureStepId`: Jump to specific step on failure
   - If neither set, follows `orderIndex` order

**Indexes:**

- `@@index([journeyId, orderIndex])` - Efficient ordered retrieval
- `@@index([journeyId, deletedAt])` - Filter active steps
- `@@index([type])` - Find steps by type

**Source:** `prisma/schema.prisma:1023-1067`

---

### JourneyExecution

A **JourneyExecution** is a running instance of a journey for a specific application.

**Table:** `journey_executions`

| Field            | Type                     | Description                                   |
| ---------------- | ------------------------ | --------------------------------------------- |
| `id`             | `uuid(7)`                | Primary key                                   |
| `journeyId`      | `string`                 | FK to journey being executed                  |
| `applicationId`  | `string`                 | FK to application being processed             |
| `organizationId` | `string`                 | FK to organization (denormalized for queries) |
| `status`         | `JourneyExecutionStatus` | Current execution state                       |
| `currentStepId`  | `string?`                | Which step is currently executing             |
| `journeyVersion` | `int`                    | Snapshot of journey version at start          |
| `startedAt`      | `datetime?`              | When execution started                        |
| `completedAt`    | `datetime?`              | When execution finished                       |
| `error`          | `text?`                  | Error message if failed                       |
| `errorCode`      | `string?`                | Error code for categorization                 |
| `context`        | `json`                   | Accumulated context from all steps            |
| `retryCount`     | `int`                    | Number of execution-level retries             |
| `triggeredById`  | `string?`                | FK to user who triggered (null if automatic)  |
| `createdAt`      | `datetime`               | Creation timestamp                            |
| `updatedAt`      | `datetime`               | Last update timestamp                         |
| `deletedAt`      | `datetime?`              | Soft-delete timestamp                         |

**Key Concepts:**

1. **Version Snapshot:** The `journeyVersion` captures which version of the journey definition was used. This ensures consistency even if the journey is modified during execution.

2. **Context Accumulation:** The `context` JSON field accumulates outputs from each step, making them available to subsequent steps.

3. **Unique Active Constraint:** Only ONE active execution (PENDING, RUNNING, PAUSED) per journey+application is allowed.

**Indexes:**

- `@@unique([journeyId, applicationId, deletedAt])` - Basic uniqueness
- `@@index([journeyId, status])` - Find executions by journey/status
- `@@index([applicationId])` - Find executions for an application
- `@@index([organizationId, status])` - Organization dashboard queries
- `@@index([status, startedAt])` - Find orphaned executions

**Database Constraint (not in Prisma):**

```sql
CREATE UNIQUE INDEX unique_active_journey_execution
ON journey_executions (journey_id, application_id)
WHERE deleted_at IS NULL
  AND status IN ('PENDING', 'RUNNING', 'PAUSED');
```

This partial index prevents TOCTOU race conditions. See [Database Constraints](#database-constraints).

**Source:** `prisma/schema.prisma:1125-1178`

---

### JourneyStepExecution

A **JourneyStepExecution** tracks the execution of a single step within a journey execution.

**Table:** `journey_step_executions`

| Field         | Type                         | Description                                  |
| ------------- | ---------------------------- | -------------------------------------------- |
| `id`          | `uuid(7)`                    | Primary key                                  |
| `executionId` | `string`                     | FK to parent journey execution               |
| `stepId`      | `string`                     | FK to step definition                        |
| `status`      | `JourneyStepExecutionStatus` | Current step state                           |
| `startedAt`   | `datetime?`                  | When step started                            |
| `completedAt` | `datetime?`                  | When step finished                           |
| `input`       | `json`                       | Input data provided to step                  |
| `output`      | `json?`                      | Output data from step (null if not complete) |
| `error`       | `text?`                      | Error message if failed                      |
| `errorCode`   | `string?`                    | Error code for categorization                |
| `retryCount`  | `int`                        | Number of retries for this step              |
| `lastRetryAt` | `datetime?`                  | Timestamp of last retry attempt              |
| `durationMs`  | `int?`                       | Execution duration in milliseconds           |
| `createdAt`   | `datetime`                   | Creation timestamp                           |
| `updatedAt`   | `datetime`                   | Last update timestamp                        |
| `deletedAt`   | `datetime?`                  | Soft-delete timestamp                        |

**Key Concepts:**

1. **Input/Output:** Steps receive input (from context) and produce output (added to context).

2. **Retry Tracking:** `retryCount` and `lastRetryAt` track retry attempts for this specific step.

3. **Duration Tracking:** `durationMs` enables performance analytics.

**Indexes:**

- `@@unique([executionId, stepId])` - One execution per step per journey run
- `@@index([executionId, status])` - Find steps in an execution
- `@@index([stepId])` - Analytics per step type
- `@@index([status, startedAt])` - Find stuck steps

**Source:** `prisma/schema.prisma:1184-1227`

---

### JourneyEvent

A **JourneyEvent** provides a complete audit trail for all journey-related actions.

**Table:** `journey_events`

| Field            | Type                 | Description                                      |
| ---------------- | -------------------- | ------------------------------------------------ |
| `id`             | `uuid(7)`            | Primary key                                      |
| `action`         | `JourneyEventAction` | What action occurred                             |
| `journeyId`      | `string?`            | FK to journey (if applicable)                    |
| `executionId`    | `string?`            | FK to execution (if applicable)                  |
| `stepId`         | `string?`            | FK to step (if applicable)                       |
| `organizationId` | `string`             | FK to organization                               |
| `userId`         | `string?`            | FK to user who performed action (null if system) |
| `metadata`       | `json?`              | Additional context                               |
| `createdAt`      | `datetime`           | When event occurred                              |
| `updatedAt`      | `datetime`           | Last update timestamp                            |
| `deletedAt`      | `datetime?`          | Soft-delete timestamp                            |

**Indexes:**

- `@@index([journeyId, action])` - Journey activity log
- `@@index([executionId])` - Execution activity log
- `@@index([organizationId, action])` - Organization-wide activity
- `@@index([userId])` - User activity log
- `@@index([createdAt])` - Chronological queries

**Source:** `prisma/schema.prisma:1233-1264`

---

## Supporting Entities

### JourneyJobPosting

Links journeys to specific job postings for trigger scoping.

**Table:** `journey_job_postings`

| Field          | Type      | Description       |
| -------------- | --------- | ----------------- |
| `id`           | `uuid(7)` | Primary key       |
| `journeyId`    | `string`  | FK to journey     |
| `jobPostingId` | `string`  | FK to job posting |

When a journey has `triggerType: APPLICATION_RECEIVED`, it can be scoped to specific job postings via this junction table. If no job postings are linked, the journey triggers for ALL job postings in the organization.

**Source:** `prisma/schema.prisma:1002-1017`

---

### JourneyStepNotification

Configures notifications when a step completes.

**Table:** `journey_step_notifications`

| Field       | Type                           | Description                    |
| ----------- | ------------------------------ | ------------------------------ |
| `id`        | `uuid(7)`                      | Primary key                    |
| `stepId`    | `string`                       | FK to step                     |
| `channel`   | `JourneyNotificationChannel`   | EMAIL, SLACK, or LINEAR        |
| `triggerOn` | `NotificationTriggerCondition` | ON_SUCCESS, ON_FAILURE, ALWAYS |
| `isEnabled` | `boolean`                      | Whether notification is active |
| `config`    | `json`                         | Channel-specific configuration |

**Source:** `prisma/schema.prisma:1073-1096`

---

### JourneyTriggerNotification

Configures notifications when a journey starts.

**Table:** `journey_trigger_notifications`

| Field       | Type                           | Description                    |
| ----------- | ------------------------------ | ------------------------------ |
| `id`        | `uuid(7)`                      | Primary key                    |
| `journeyId` | `string`                       | FK to journey                  |
| `channel`   | `JourneyNotificationChannel`   | EMAIL, SLACK, or LINEAR        |
| `triggerOn` | `NotificationTriggerCondition` | ON_SUCCESS, ON_FAILURE, ALWAYS |
| `isEnabled` | `boolean`                      | Whether notification is active |
| `config`    | `json`                         | Channel-specific configuration |

**Source:** `prisma/schema.prisma:1102-1119`

---

## Enums

### JourneyStatus

Journey lifecycle states:

| Value      | Description                          |
| ---------- | ------------------------------------ |
| `DRAFT`    | Being edited, not triggerable        |
| `ACTIVE`   | Running, will trigger on events      |
| `PAUSED`   | Temporarily stopped                  |
| `ARCHIVED` | Soft-archived, preserved for history |

**State Transitions:**

```
DRAFT → ACTIVE → PAUSED → ACTIVE (cycle allowed)
              ↓
          ARCHIVED → DRAFT (restore)
```

### JourneyTriggerType

What event starts a journey:

| Value                        | Description                  |
| ---------------------------- | ---------------------------- |
| `APPLICATION_RECEIVED`       | New application submitted    |
| `APPLICATION_STATUS_CHANGED` | Application status changes   |
| `MANUAL`                     | Explicitly triggered via API |

### JourneyStepType

Available step actions:

| Value                   | Description                | Status      |
| ----------------------- | -------------------------- | ----------- |
| `ANALYZE_CV`            | AI-powered resume analysis | Implemented |
| `AI_SCREEN_CALL`        | Automated phone screening  | Planned     |
| `AI_SCREEN_VIDEO`       | Video interview analysis   | Planned     |
| `HIRING_MANAGER_SCREEN` | Human review step          | Planned     |
| `END`                   | Marks journey completion   | Implemented |

### JourneyExecutionStatus

Execution lifecycle states:

| Value       | Description             |
| ----------- | ----------------------- |
| `PENDING`   | Queued, not yet started |
| `RUNNING`   | Currently executing     |
| `PAUSED`    | Manually paused         |
| `COMPLETED` | Finished successfully   |
| `FAILED`    | Finished with error     |
| `CANCELLED` | Manually cancelled      |
| `TIMED_OUT` | Exceeded time limit     |

### JourneyStepExecutionStatus

Step execution states:

| Value       | Description                      |
| ----------- | -------------------------------- |
| `PENDING`   | Not yet started                  |
| `RUNNING`   | Currently executing              |
| `WAITING`   | Awaiting external action (async) |
| `COMPLETED` | Finished successfully            |
| `FAILED`    | Finished with error              |
| `SKIPPED`   | Conditionally skipped            |
| `CANCELLED` | Manually cancelled               |
| `TIMED_OUT` | Exceeded time limit              |

### JourneyEventAction

Audit trail actions:

| Category          | Actions                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| Journey Lifecycle | `JOURNEY_CREATED`, `JOURNEY_UPDATED`, `JOURNEY_ACTIVATED`, `JOURNEY_PAUSED`, `JOURNEY_ARCHIVED`, `JOURNEY_DELETED` |
| Step Management   | `STEP_ADDED`, `STEP_UPDATED`, `STEP_REMOVED`, `STEP_REORDERED`                                                     |
| Notifications     | `NOTIFICATION_ADDED`, `NOTIFICATION_UPDATED`, `NOTIFICATION_REMOVED`, `NOTIFICATION_SENT`, `NOTIFICATION_FAILED`   |
| Execution         | `EXECUTION_STARTED`, `EXECUTION_COMPLETED`, `EXECUTION_FAILED`, `EXECUTION_CANCELLED`                              |
| Step Execution    | `STEP_EXECUTION_STARTED`, `STEP_EXECUTION_COMPLETED`, `STEP_EXECUTION_FAILED`, `STEP_EXECUTION_RETRIED`            |

---

## Database Constraints

### Partial Unique Index

Prisma cannot express partial/filtered indexes, so this is created via raw SQL migration:

```sql
-- Migration: 20251211200000_add_active_execution_unique_constraint
CREATE UNIQUE INDEX unique_active_journey_execution
ON journey_executions (journey_id, application_id)
WHERE deleted_at IS NULL
  AND status IN ('PENDING', 'RUNNING', 'PAUSED');
```

**Purpose:** Prevents race conditions (TOCTOU - Time-of-Check-Time-of-Use) where two concurrent requests could both find no active execution and create duplicates.

**How It Works:**

- The index only includes rows where `status` is one of the active states
- Completed/failed/cancelled executions are not included
- A second active execution for the same journey+application will violate the constraint

**Verification:**

```bash
pnpm db:verify-constraints
```

**Documentation:** This constraint is documented in `prisma/schema.prisma` lines 23-37.

---

## Polymorphic Configuration

The system uses JSON fields for polymorphic configuration, allowing different data structures per type.

### Trigger Configuration

| Trigger Type                 | Config Structure                             |
| ---------------------------- | -------------------------------------------- |
| `APPLICATION_RECEIVED`       | `{ allJobPostings?: boolean }`               |
| `APPLICATION_STATUS_CHANGED` | `{ statusFrom?: string, statusTo?: string }` |
| `MANUAL`                     | `{}`                                         |

### Step Configuration

| Step Type               | Config Structure                                                        |
| ----------------------- | ----------------------------------------------------------------------- |
| `ANALYZE_CV`            | `{ scoreThreshold?: number, criteria?: string[] }`                      |
| `AI_SCREEN_CALL`        | `{ duration?: number, questions?: string[], language?: string }`        |
| `AI_SCREEN_VIDEO`       | `{ duration?: number, questions?: string[], recordVideo?: boolean }`    |
| `HIRING_MANAGER_SCREEN` | `{ hiringManagerId?: string, duration?: number, meetingType?: string }` |
| `END`                   | `{}`                                                                    |

### Notification Configuration

| Channel  | Config Structure                                                                           |
| -------- | ------------------------------------------------------------------------------------------ |
| `EMAIL`  | `{ recipient: string, templateId: string, customEmail?: string, senderAccountId: string }` |
| `SLACK`  | `{ workspaceId: string, channelId: string, messageTemplate?: string }`                     |
| `LINEAR` | `{ teamId: string, projectId?: string, priority?: number }`                                |

---

## Related Documents

- [01 - Architecture](./01-architecture.md) - System structure
- [03 - Fractional Indexing](./03-fractional-indexing.md) - Step ordering details
- [04 - Execution Engine](./04-execution-engine.md) - How entities are used at runtime

---

_Last updated: December 2024_
