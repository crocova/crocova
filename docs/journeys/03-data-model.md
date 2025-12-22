# Data Model

## Entity Relationship

```
┌─────────────────┐       ┌──────────────────┐
│   Organization  │───────│      Journey     │
└─────────────────┘       └────────┬─────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
          ▼                        ▼                        ▼
┌─────────────────┐     ┌──────────────────┐    ┌───────────────────┐
│ JourneyJobPosting│     │   JourneyStep    │    │JourneyTriggerNotif│
└─────────────────┘     └────────┬─────────┘    └───────────────────┘
          │                      │
          ▼                      ▼
┌─────────────────┐     ┌──────────────────┐
│   JobPosting    │     │JourneyStepNotif  │
└─────────────────┘     └──────────────────┘

┌─────────────────┐     ┌──────────────────┐
│JourneyExecution │─────│JourneyStepExec   │
└────────┬────────┘     └──────────────────┘
         │
         ▼
┌─────────────────┐
│   Application   │
└─────────────────┘
```

---

## Core Entities

### Journey

| Field            | Type      | Description                     |
| ---------------- | --------- | ------------------------------- |
| `id`             | UUID      | Primary key                     |
| `organizationId` | UUID      | Owner organization              |
| `name`           | String    | Display name (unique per org)   |
| `description`    | String?   | Optional description            |
| `status`         | Enum      | DRAFT, ACTIVE, PAUSED, ARCHIVED |
| `triggerType`    | Enum      | What starts the journey         |
| `triggerConfig`  | JSON      | Trigger-specific config         |
| `version`        | Int       | Incremented on changes          |
| `createdById`    | UUID      | Creator user                    |
| `deletedAt`      | DateTime? | Soft delete timestamp           |

**Indexes:**

- `(organizationId, name, deletedAt)` - Unique
- `(organizationId, status)` - Query optimization

### JourneyStep

| Field            | Type    | Description                   |
| ---------------- | ------- | ----------------------------- |
| `id`             | UUID    | Primary key                   |
| `journeyId`      | UUID    | Parent journey                |
| `name`           | String  | Display name                  |
| `type`           | Enum    | ANALYZE_CV, END, etc.         |
| `isEnabled`      | Boolean | Can disable without delete    |
| `config`         | JSON    | Type-specific config          |
| `orderIndex`     | String  | Fractional index for ordering |
| `timeoutSeconds` | Int?    | Step timeout                  |
| `maxRetries`     | Int     | Retry attempts (default: 3)   |
| `retryDelayMs`   | Int     | Delay between retries         |

**Note:** `orderIndex` uses fractional indexing for O(1) insertions.

### JourneyExecution

| Field            | Type    | Description                       |
| ---------------- | ------- | --------------------------------- |
| `id`             | UUID    | Primary key                       |
| `journeyId`      | UUID    | Journey being executed            |
| `applicationId`  | UUID    | Target application                |
| `organizationId` | UUID    | For query optimization            |
| `status`         | Enum    | PENDING, RUNNING, COMPLETED, etc. |
| `currentStepId`  | UUID?   | Active step                       |
| `journeyVersion` | Int     | Snapshot for consistency          |
| `context`        | JSON    | Accumulated step outputs          |
| `error`          | String? | Error message if failed           |
| `errorCode`      | String? | Error code if failed              |

**Constraints:**

- Partial unique index prevents duplicate active executions per application

### JourneyStepExecution

| Field         | Type    | Description                       |
| ------------- | ------- | --------------------------------- |
| `id`          | UUID    | Primary key                       |
| `executionId` | UUID    | Parent execution                  |
| `stepId`      | UUID    | Step being executed               |
| `status`      | Enum    | PENDING, RUNNING, COMPLETED, etc. |
| `input`       | JSON    | Input provided to step            |
| `output`      | JSON?   | Step output                       |
| `error`       | String? | Error message                     |
| `retryCount`  | Int     | Current retry attempt             |
| `durationMs`  | Int?    | Execution duration                |

---

## Notification Entities

### JourneyStepNotification

| Field       | Type    | Description                    |
| ----------- | ------- | ------------------------------ |
| `id`        | UUID    | Primary key                    |
| `stepId`    | UUID    | Parent step                    |
| `channel`   | Enum    | EMAIL, SLACK, LINEAR           |
| `triggerOn` | Enum    | ON_SUCCESS, ON_FAILURE, ALWAYS |
| `isEnabled` | Boolean | Toggle without delete          |
| `config`    | JSON    | Channel-specific config        |

### JourneyTriggerNotification

Same structure, but linked to `journeyId` instead of `stepId`.

---

## Junction Tables

### JourneyJobPosting

Links journeys to specific job postings for scoped triggering.

| Field          | Type | Description |
| -------------- | ---- | ----------- |
| `id`           | UUID | Primary key |
| `journeyId`    | UUID | Journey     |
| `jobPostingId` | UUID | Job posting |

**Constraint:** One journey per job posting (unique on `jobPostingId` where not deleted)

---

## Audit Trail

### JourneyEvent

| Field            | Type  | Description            |
| ---------------- | ----- | ---------------------- |
| `id`             | UUID  | Primary key            |
| `action`         | Enum  | Event type (see below) |
| `journeyId`      | UUID? | Related journey        |
| `executionId`    | UUID? | Related execution      |
| `stepId`         | UUID? | Related step           |
| `organizationId` | UUID  | For querying           |
| `userId`         | UUID? | User who triggered     |
| `metadata`       | JSON? | Additional data        |

**Event Actions:**

- `JOURNEY_CREATED`, `JOURNEY_UPDATED`, `JOURNEY_DELETED`
- `JOURNEY_ACTIVATED`, `JOURNEY_PAUSED`, `JOURNEY_ARCHIVED`, `JOURNEY_RESTORED`
- `STEP_ADDED`, `STEP_UPDATED`, `STEP_DELETED`
- `NOTIFICATION_ADDED`, `NOTIFICATION_UPDATED`, `NOTIFICATION_DELETED`
- `EXECUTION_STARTED`, `EXECUTION_COMPLETED`, `EXECUTION_FAILED`
- `STEP_EXECUTION_STARTED`, `STEP_EXECUTION_COMPLETED`, `STEP_EXECUTION_FAILED`

---

## Enums Reference

```prisma
enum JourneyStatus {
  DRAFT
  ACTIVE
  PAUSED
  ARCHIVED
}

enum JourneyTriggerType {
  APPLICATION_RECEIVED
  APPLICATION_STATUS_CHANGED
  MANUAL
}

enum JourneyStepType {
  ANALYZE_CV
  AI_SCREEN_CALL
  AI_SCREEN_VIDEO
  HIRING_MANAGER_SCREEN
  END
}

enum JourneyExecutionStatus {
  PENDING
  RUNNING
  PAUSED
  COMPLETED
  FAILED
  CANCELLED
  TIMED_OUT
}

enum JourneyStepExecutionStatus {
  PENDING
  RUNNING
  WAITING
  COMPLETED
  FAILED
  SKIPPED
  CANCELLED
  TIMED_OUT
}

enum JourneyNotificationChannel {
  EMAIL
  SLACK
  LINEAR
}

enum NotificationTriggerCondition {
  ON_SUCCESS
  ON_FAILURE
  ALWAYS
}
```

---

## Source Files

- **Schema**: `apps/api/prisma/schema.prisma` (lines 750-1260)
- **Migrations**: `apps/api/prisma/migrations/`
