# Key Concepts

## Journey

A **Journey** is a reusable workflow template that defines the steps an application goes through.

| Property        | Description                                |
| --------------- | ------------------------------------------ |
| `id`            | Unique identifier                          |
| `name`          | Display name                               |
| `status`        | `DRAFT` → `ACTIVE` → `PAUSED` → `ARCHIVED` |
| `triggerType`   | What starts the journey                    |
| `triggerConfig` | Trigger-specific configuration             |
| `version`       | Incremented on changes                     |
| `steps`         | Ordered list of steps                      |

**Status Lifecycle:**

```
DRAFT ─────► ACTIVE ◄────► PAUSED
                │
                ▼
            ARCHIVED
```

---

## Step

A **Step** is a single action within a journey.

| Property         | Description                       |
| ---------------- | --------------------------------- |
| `id`             | Unique identifier                 |
| `name`           | Display name                      |
| `type`           | Step type (ANALYZE_CV, END, etc.) |
| `config`         | Type-specific configuration       |
| `isEnabled`      | Can be disabled without deletion  |
| `orderIndex`     | Fractional index for ordering     |
| `maxRetries`     | Retry attempts on failure         |
| `timeoutSeconds` | Step timeout                      |

**Step Types:**

| Type                    | Description              | Status      |
| ----------------------- | ------------------------ | ----------- |
| `ANALYZE_CV`            | AI resume analysis       | Implemented |
| `AI_SCREEN_CALL`        | AI phone screening       | Planned     |
| `AI_SCREEN_VIDEO`       | AI video interview       | Planned     |
| `HIRING_MANAGER_SCREEN` | Human review             | Planned     |
| `END`                   | Marks journey completion | Implemented |

→ See [04-step-types.md](./04-step-types.md) for configurations

---

## Execution

An **Execution** is a running instance of a journey for a specific application.

| Property         | Description              |
| ---------------- | ------------------------ |
| `id`             | Unique identifier        |
| `journeyId`      | Parent journey           |
| `applicationId`  | Target application       |
| `status`         | Current state            |
| `currentStepId`  | Step being executed      |
| `context`        | Accumulated step outputs |
| `journeyVersion` | Snapshot for consistency |

**Execution Status:**

```
PENDING ──► RUNNING ──► COMPLETED
              │
              ├──► FAILED
              ├──► CANCELLED
              └──► TIMED_OUT
```

**Step Execution Status:**

- `PENDING` - Not started
- `RUNNING` - In progress
- `WAITING` - Async step waiting callback
- `COMPLETED` - Finished successfully
- `FAILED` - Finished with error
- `SKIPPED` - Disabled step
- `CANCELLED` - Manually stopped
- `TIMED_OUT` - Exceeded timeout

---

## Trigger

A **Trigger** defines when a journey starts.

| Type                         | Description                |
| ---------------------------- | -------------------------- |
| `APPLICATION_RECEIVED`       | New application submitted  |
| `APPLICATION_STATUS_CHANGED` | Application status changes |
| `MANUAL`                     | Started via API            |

**Trigger Config Examples:**

```typescript
// APPLICATION_RECEIVED
{
  jobPostingIds: ["job-123", "job-456"],  // Scope to specific jobs
  allJobPostings: false
}

// APPLICATION_STATUS_CHANGED
{
  statusFrom: "PENDING",
  statusTo: "REVIEWING"
}

// MANUAL
{}  // No config needed
```

---

## Notification

A **Notification** sends alerts at specific points in the journey.

**Levels:**

- **Trigger notifications**: Fire when journey starts
- **Step notifications**: Fire based on step outcome

**Channels:**
| Channel | Status |
|---------|--------|
| `EMAIL` | Implemented |
| `SLACK` | Planned |
| `LINEAR` | Planned |

**Trigger Conditions:**
| Condition | When |
|-----------|------|
| `success` / `ON_SUCCESS` | Step completed successfully |
| `failure` / `ON_FAILURE` | Step failed |
| `both` / `ALWAYS` | Either outcome |

→ See [11-notifications.md](./11-notifications.md) for configuration

---

## Source Files

- **Enums**: `apps/api/prisma/schema.prisma` (lines 753-810)
- **Frontend types**: `apps/web/types/journey.ts`
