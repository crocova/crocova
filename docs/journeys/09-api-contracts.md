# API Contracts

This document describes the data contracts between frontend and backend.

---

## API Endpoints

| Method   | Endpoint                                      | Description         |
| -------- | --------------------------------------------- | ------------------- |
| `GET`    | `/organizations/:orgId/journeys`              | List journeys       |
| `GET`    | `/organizations/:orgId/journeys/:id`          | Get journey details |
| `POST`   | `/organizations/:orgId/journeys`              | Create journey      |
| `PATCH`  | `/organizations/:orgId/journeys/:id`          | Update journey      |
| `DELETE` | `/organizations/:orgId/journeys/:id`          | Delete journey      |
| `POST`   | `/organizations/:orgId/journeys/:id/activate` | Activate journey    |
| `POST`   | `/organizations/:orgId/journeys/:id/pause`    | Pause journey       |
| `POST`   | `/organizations/:orgId/journeys/:id/archive`  | Archive journey     |
| `POST`   | `/organizations/:orgId/journeys/:id/restore`  | Restore journey     |

**Source:** `apps/web/lib/api/client.ts` (lines 722-807)

---

## Request DTOs (Frontend → Backend)

### CreateJourneyDto

```typescript
interface CreateJourneyDto {
  name: string
  description?: string
  triggerType: JourneyTriggerType
  triggerConfig: Record<string, unknown>
  jobPostingIds?: string[]
  steps: CreateJourneyStepDto[]
  triggerNotifications: CreateJourneyNotificationDto[]
}

interface CreateJourneyStepDto {
  name: string
  type: JourneyStepType
  isEnabled: boolean
  config: Record<string, unknown>
  notifications: CreateJourneyNotificationDto[]
}

interface CreateJourneyNotificationDto {
  channel: JourneyNotificationChannel
  triggerOn: NotificationTriggerCondition // "ON_SUCCESS" | "ON_FAILURE" | "ALWAYS"
  isEnabled: boolean
  config: Record<string, unknown>
}
```

### UpdateJourneyDto

Same as create, but with optional `id` fields:

```typescript
interface UpdateJourneyDto {
  name?: string
  description?: string | null
  triggerType?: JourneyTriggerType
  triggerConfig?: Record<string, unknown>
  jobPostingIds?: string[]
  steps?: UpdateJourneyStepDto[]
  triggerNotifications?: UpdateJourneyNotificationDto[]
}

interface UpdateJourneyStepDto {
  id?: string // Include for existing steps, omit for new
  name: string
  type: JourneyStepType
  isEnabled: boolean
  config: Record<string, unknown>
  notifications: UpdateJourneyNotificationDto[]
}
```

---

## Response DTOs (Backend → Frontend)

### JourneyDto

Basic journey response:

```typescript
interface JourneyDto {
  id: string
  organizationId: string
  name: string
  description: string | null
  status: JourneyStatus
  triggerType: JourneyTriggerType
  triggerConfig: Record<string, unknown>
  version: number
  createdAt: string
  updatedAt: string
}
```

### JourneyWithDetailsDto

Full journey with relationships:

```typescript
interface JourneyWithDetailsDto extends JourneyDto {
  createdBy: UserSummaryDto
  updatedBy: UserSummaryDto | null
  steps: JourneyStepWithNotificationsDto[]
  triggerNotifications: JourneyNotificationDto[]
  jobPostings: JourneyJobPostingSummaryDto[]
  executionCount: number
  activeExecutionCount: number
}

interface JourneyStepWithNotificationsDto {
  id: string
  journeyId: string
  name: string
  type: JourneyStepType
  isEnabled: boolean
  config: Record<string, unknown>
  orderIndex: string
  timeoutSeconds: number | null
  maxRetries: number
  retryDelayMs: number
  notifications: JourneyNotificationDto[]
}

interface JourneyNotificationDto {
  id: string
  channel: JourneyNotificationChannel
  triggerOn: NotificationTriggerCondition // "ON_SUCCESS" | "ON_FAILURE" | "ALWAYS"
  isEnabled: boolean
  config: Record<string, unknown>
}
```

---

## Frontend Types

### JourneyFormState

Internal form state (different from DTOs):

```typescript
interface JourneyFormState {
  id?: string
  name: string
  description: string
  status: JourneyStatus
  triggerType: JourneyTriggerType
  triggerConfig: TriggerConfig
  triggerNotifications: JourneyNotificationFormState[]
  steps: JourneyStepFormState[]
}

interface JourneyStepFormState {
  id: string // Client-generated: "step-{uuid}"
  name: string
  type: JourneyStepType
  order: number // Numeric order (not fractional)
  config: StepConfig
  isEnabled: boolean
  isExpanded: boolean // UI state only
  notifications: JourneyNotificationFormState[]
}

interface JourneyNotificationFormState {
  id: string // Client-generated: "notif-{uuid}"
  channel: JourneyNotificationChannel
  triggerOn: "success" | "failure" | "both" // Different from backend!
  isEnabled: boolean
  emailConfig?: EmailNotificationConfig
  slackConfig?: SlackNotificationConfig
  linearConfig?: LinearNotificationConfig
}
```

**Key differences from backend:**

- `id` is client-generated (prefix: `step-`, `notif-`)
- `triggerOn` uses lowercase (`"success"` vs `"ON_SUCCESS"`)
- `isExpanded` exists only in frontend
- Notification config is separated by channel

---

## Transformations

### Frontend → Backend (Creating)

**File:** `apps/web/app/[locale]/dashboard/journeys/new/page.tsx`

```typescript
function transformToCreateDto(formState: JourneyFormState): CreateJourneyDto {
  return {
    name: formState.name,
    description: formState.description || undefined,
    triggerType: formState.triggerType,
    triggerConfig: formState.triggerConfig,
    jobPostingIds: formState.triggerConfig.jobPostingIds,
    steps: formState.steps
      .filter((s) => s.type !== "END") // END steps filtered
      .map(transformStepForCreate),
    triggerNotifications: formState.triggerNotifications.map(transformNotificationForCreate),
  }
}

function transformNotificationForCreate(n: JourneyNotificationFormState) {
  return {
    channel: n.channel,
    triggerOn: mapTriggerOn(n.triggerOn), // "success" → "ON_SUCCESS"
    isEnabled: n.isEnabled,
    config: getNotificationConfig(n),
  }
}
```

### Backend → Frontend (Loading)

**File:** `apps/web/app/[locale]/dashboard/journeys/[journeyId]/edit/page.tsx`

```typescript
function transformToFormState(journey: JourneyWithDetailsDto): JourneyFormState {
  return {
    id: journey.id,
    name: journey.name,
    description: journey.description || "",
    status: journey.status,
    triggerType: journey.triggerType,
    triggerConfig: journey.triggerConfig,
    triggerNotifications: journey.triggerNotifications.map(transformNotification),
    steps: [
      ...journey.steps.map(transformStep),
      createEndStep(), // Re-add END step for UI
    ],
  }
}

function transformNotification(n: JourneyNotificationDto) {
  return {
    id: n.id,
    channel: n.channel,
    triggerOn: mapTriggerOnReverse(n.triggerOn), // "ON_SUCCESS" → "success"
    isEnabled: n.isEnabled,
    ...parseNotificationConfig(n.config, n.channel),
  }
}
```

---

## Trigger Condition Mapping

| Frontend    | Backend        |
| ----------- | -------------- |
| `"success"` | `"ON_SUCCESS"` |
| `"failure"` | `"ON_FAILURE"` |
| `"both"`    | `"ALWAYS"`     |

```typescript
function mapTriggerOn(frontend: string): string {
  const map = {
    success: "ON_SUCCESS",
    failure: "ON_FAILURE",
    both: "ALWAYS",
  }
  return map[frontend]
}

function mapTriggerOnReverse(backend: string): string {
  const map = {
    ON_SUCCESS: "success",
    ON_FAILURE: "failure",
    ALWAYS: "both",
  }
  return map[backend]
}
```

---

## ID Handling

Client-generated IDs vs backend IDs:

```typescript
// Client-generated IDs have prefixes
const isClientId = (id: string) => id.startsWith("step-") || id.startsWith("notif-")

// When updating, only include id for existing items
function transformStepForUpdate(step: JourneyStepFormState) {
  return {
    ...(isClientId(step.id) ? {} : { id: step.id }),
    name: step.name,
    type: step.type,
    // ...
  }
}
```

**Rule:** If `id` starts with `step-` or `notif-`, it's a new item (don't send `id` to backend).

---

## Notification Config Structure

Email config sent to backend:

```typescript
{
  recipient: "APPLICANT" | "HIRING_MANAGER" | "TEAM_MEMBERS" | "CUSTOM_EMAIL",
  customEmail?: string,
  templateId: string,
  templateName?: string,
  senderAccountId: string
}
```

Slack config (planned):

```typescript
{
  workspaceId: string,
  channelId: string,
  channelName?: string,
  messageTemplate?: string
}
```

Linear config (planned):

```typescript
{
  teamId: string,
  teamName?: string,
  projectId?: string,
  issueTitle: string,
  labels?: string[]
}
```

---

## Source Files

**Backend DTOs:**

- `apps/api/src/journeys/dtos/create-journey.dto.ts`
- `apps/api/src/journeys/dtos/update-journey.dto.ts`
- `apps/api/src/journeys/dtos/journey.dto.ts`

**Frontend Types:**

- `apps/web/types/journey.ts`

**API Client:**

- `apps/web/lib/api/client.ts` (lines 722-807)

**Transformations:**

- `apps/web/app/[locale]/dashboard/journeys/new/page.tsx`
- `apps/web/app/[locale]/dashboard/journeys/[journeyId]/edit/page.tsx`
