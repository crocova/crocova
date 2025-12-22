# Notifications

The notification system sends alerts at specific points in journey execution.

---

## Notification Levels

### Trigger Notifications

Fire when a journey starts (before any steps execute).

**Use cases:**

- Notify hiring manager of new application
- Log journey start to Slack channel
- Create Linear issue for tracking

**Stored in:** `JourneyTriggerNotification`

### Step Notifications

Fire based on step execution outcome.

**Trigger conditions:**
| Condition | When |
|-----------|------|
| `ON_SUCCESS` | Step completed successfully |
| `ON_FAILURE` | Step failed (after all retries) |
| `ALWAYS` | Either outcome |

**Use cases:**

- Email applicant when CV analysis passes
- Alert team when screening fails
- Create issue when human review needed

**Stored in:** `JourneyStepNotification`

---

## Channels

### EMAIL (Implemented)

Send emails via connected Gmail accounts.

**Configuration:**

```typescript
interface EmailNotificationConfig {
  senderAccountId: string // Connected Gmail account
  recipient: JourneyNotificationRecipient
  customEmail?: string // If recipient is CUSTOM_EMAIL
  templateId: string // Email template
  templateName?: string // For display
}

type JourneyNotificationRecipient = "APPLICANT" | "HIRING_MANAGER" | "TEAM_MEMBERS" | "CUSTOM_EMAIL"
```

**Requirements for valid email notification:**

- `senderAccountId` - Gmail account must be connected
- `templateId` - Template must exist
- `recipient` - Must be set
- If `CUSTOM_EMAIL`, `customEmail` must be provided

**Template Variables:**

- `{{applicant.name}}`
- `{{applicant.email}}`
- `{{job.title}}`
- `{{step.output.*}}` - Previous step outputs

### SLACK (Planned)

Post messages to Slack channels.

**Configuration:**

```typescript
interface SlackNotificationConfig {
  workspaceId: string
  channelId: string
  channelName?: string // For display
  messageTemplate?: string
  mentionUsers?: string[]
  includeApplicantDetails?: boolean
  includeStepResults?: boolean
}
```

### LINEAR (Planned)

Create issues in Linear.

**Configuration:**

```typescript
interface LinearNotificationConfig {
  teamId: string
  teamName?: string // For display
  projectId?: string
  projectName?: string
  issueTitle?: string
  issueDescription?: string
  labels?: string[]
  priority?: 0 | 1 | 2 | 3 | 4 // Urgent to Low
  assigneeId?: string
  assigneeName?: string
}
```

---

## Frontend Form State

Notifications in frontend use slightly different structure:

```typescript
interface JourneyNotificationFormState {
  id: string // Client-generated
  channel: JourneyNotificationChannel
  triggerOn: "success" | "failure" | "both" // Lowercase
  isEnabled: boolean

  // Channel-specific (only one populated)
  emailConfig?: EmailNotificationConfig
  slackConfig?: SlackNotificationConfig
  linearConfig?: LinearNotificationConfig
}
```

**Note:** Frontend uses `"success"`, backend uses `"ON_SUCCESS"`.
See [09-api-contracts.md](./09-api-contracts.md) for mapping.

---

## UI Components

### NotificationList

Collapsible list showing all notifications for a step/trigger.

**Features:**

- Shows channel icons and counts
- Collapse/expand toggle
- Add notification button

**Location:** `apps/web/components/ui-v3/molecules/notification-list.tsx`

### NotificationCard

Individual notification card.

**Features:**

- Channel icon and label
- Trigger condition badge
- Enable/disable switch
- Delete button
- Expandable configuration
- **Full row is clickable** (not just arrow)

**Location:** `apps/web/components/ui-v3/molecules/notification-card.tsx`

### Channel-Specific Configs

| Component                  | Channel |
| -------------------------- | ------- |
| `NotificationConfigEmail`  | EMAIL   |
| `NotificationConfigSlack`  | SLACK   |
| `NotificationConfigLinear` | LINEAR  |

**Location:** `apps/web/components/ui-v3/molecules/notification-config-*.tsx`

---

## Validation

### Email Notification Validation

```typescript
function isNotificationConfigured(notification: JourneyNotificationFormState): boolean {
  if (notification.channel === "EMAIL") {
    const config = notification.emailConfig
    return !!(
      config?.senderAccountId &&
      config?.templateId &&
      config?.recipient &&
      (config.recipient !== "CUSTOM_EMAIL" || config.customEmail)
    )
  }
  // Other channels: true for now (planned)
  return true
}
```

### Duplicate Detection

```typescript
function isDuplicateEmailNotification(
  notification: JourneyNotificationFormState,
  allNotifications: JourneyNotificationFormState[]
): boolean {
  if (notification.channel !== "EMAIL") return false

  const config = notification.emailConfig
  return allNotifications.some(
    (other) =>
      other.id !== notification.id &&
      other.channel === "EMAIL" &&
      other.triggerOn === notification.triggerOn &&
      other.emailConfig?.templateId === config?.templateId &&
      other.emailConfig?.recipient === config?.recipient
  )
}
```

---

## Backend Processing

### NotificationDispatchListener

Listens for step completion/failure events and dispatches notifications.

```typescript
@OnEvent("journey.step.completed")
async handleStepCompleted(event: JourneyStepCompletedEvent) {
  const notifications = await this.findNotifications(event.stepId, "ON_SUCCESS")
  await this.dispatchAll(notifications, event)
}

@OnEvent("journey.step.failed")
async handleStepFailed(event: JourneyStepFailedEvent) {
  const notifications = await this.findNotifications(event.stepId, "ON_FAILURE")
  await this.dispatchAll(notifications, event)
}
```

**Location:** `apps/api/src/journeys/execution/listeners/notification-dispatch.listener.ts`

---

## Data Flow

```
Step completes
      │
      ▼
Emit JourneyStepCompletedEvent
      │
      ▼
NotificationDispatchListener.handleStepCompleted()
      │
      ▼
Find notifications (triggerOn: ON_SUCCESS or ALWAYS)
      │
      ▼
For each notification:
      │
      ├─► EMAIL: EmailService.send()
      ├─► SLACK: SlackService.postMessage()
      └─► LINEAR: LinearService.createIssue()
```

---

## Source Files

**Backend:**

- `apps/api/src/journeys/execution/listeners/notification-dispatch.listener.ts`
- `apps/api/prisma/schema.prisma` (JourneyStepNotification, JourneyTriggerNotification)

**Frontend:**

- `apps/web/types/journey.ts` (notification types)
- `apps/web/components/ui-v3/molecules/notification-*.tsx`
- `apps/web/components/ui-v3/molecules/actions-panel.tsx`
