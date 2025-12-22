# Frontend Architecture

The journey builder is a React-based visual editor for creating and editing journeys.

---

## Component Hierarchy

```
JourneyEditorTemplate
│
├── Header (name, status, actions)
│
├── JourneyBuilderCanvas
│   │
│   ├── TriggerBlock
│   │   ├── TriggerTypeSelector (Dropdown)
│   │   ├── JobPostingSelector (MultiSelectDropdown)
│   │   └── NotificationList
│   │       └── NotificationCard[]
│   │
│   ├── FlowConnector
│   │   └── "Add Step" button
│   │
│   ├── JourneyStepCard[] (drag-and-drop via dnd-kit)
│   │   ├── Step header (icon, name, type badge)
│   │   ├── Step summary (when collapsed)
│   │   ├── Step configuration (when expanded)
│   │   └── NotificationList
│   │
│   └── StepTypeSelector (modal)
│
└── StepConfigurationPanel (right sidebar)
    ├── TriggerConfiguration
    ├── StepConfiguration
    │   ├── AnalyzeCVConfig
    │   ├── AIScreenCallConfig
    │   └── ... (per step type)
    └── ActionsPanel
        └── NotificationConfig (Email/Slack/Linear)
```

---

## State Management

### useJourneyBuilder Hook

Central hook managing all journey form state using `useReducer`.

```typescript
function useJourneyBuilder(initialState?: JourneyFormState) {
  return {
    formState: JourneyFormState

    // Form actions
    setName(name: string)
    setDescription(description: string)
    setStatus(status: JourneyStatus)
    setTriggerType(type: JourneyTriggerType)
    setTriggerConfig(config: TriggerConfig)
    setFormState(state: JourneyFormState)
    resetForm()

    // Helpers
    getEffectiveName(jobPostings: JobPosting[]): string
    setNameIfEmpty(name: string)

    // Step actions
    addStep(type: JourneyStepType): string  // Returns step ID
    addStepAt(type, index): string
    updateStep(id, updates: Partial<JourneyStepFormState>)
    updateStepConfig(id, config)
    deleteStep(id)
    reorderSteps(activeId, overId)
    toggleStepExpanded(id)
    toggleStepEnabled(id)

    // Step notification actions
    addNotification(stepId, channel?, triggerOn?)
    updateNotification(stepId, notificationId, updates)
    deleteNotification(stepId, notificationId)
    toggleNotificationEnabled(stepId, notificationId)

    // Trigger notification actions
    addTriggerNotification(channel?, triggerOn?)
    updateTriggerNotification(notificationId, updates)
    deleteTriggerNotification(notificationId)
    toggleTriggerNotificationEnabled(notificationId)
  }
}
```

### Form State Shape

```typescript
interface JourneyFormState {
  id?: string // Set when editing
  name: string
  description: string
  status: JourneyStatus
  triggerType: JourneyTriggerType
  triggerConfig: TriggerConfig
  triggerNotifications: JourneyNotificationFormState[]
  steps: JourneyStepFormState[]
}

interface JourneyStepFormState {
  id: string // Client-generated (step-xxx)
  name: string
  type: JourneyStepType
  order: number
  config: StepConfig // Type-specific
  isEnabled: boolean
  isExpanded: boolean
  notifications: JourneyNotificationFormState[]
}

interface JourneyNotificationFormState {
  id: string // Client-generated (notif-xxx)
  channel: JourneyNotificationChannel
  triggerOn: NotificationTriggerCondition // "success" | "failure" | "both"
  isEnabled: boolean
  emailConfig?: EmailNotificationConfig
  slackConfig?: SlackNotificationConfig
  linearConfig?: LinearNotificationConfig
}
```

---

## Key Components

### JourneyBuilderCanvas

Main editing area with drag-and-drop support.

**Features:**

- Renders trigger block at top
- Renders step cards with flow connectors
- Supports drag-and-drop reordering via `@dnd-kit/sortable`
- "Add step" buttons between steps
- Empty state guidance

**Location:** `apps/web/components/ui-v3/organisms/journey-builder/canvas.tsx`

### TriggerBlock

Configures journey trigger settings.

**Features:**

- Trigger type dropdown
- Job posting multi-select (for APPLICATION_RECEIVED)
- Trigger-level notifications
- Collapsible configuration

**Location:** `apps/web/components/ui-v3/organisms/journey-builder/trigger-block.tsx`

### JourneyStepCard

Individual step in the pipeline.

**Features:**

- Drag handle for reordering
- Expand/collapse configuration
- Enable/disable toggle
- Delete button
- Type-specific summary
- Notifications section

**Location:** `apps/web/components/ui-v3/organisms/journey-builder/step-card.tsx`

### NotificationCard

Individual notification configuration.

**Features:**

- Channel icon and label
- Trigger condition badge (On Success/On Failure)
- Enable/disable toggle
- Expand for configuration
- Delete button
- **Clickable row** - click anywhere to expand (not just arrow)

**Location:** `apps/web/components/ui-v3/molecules/notification-card.tsx`

### StepConfigurationPanel

Right sidebar for detailed configuration.

**Features:**

- Shows when step or trigger is selected
- Type-specific configuration forms
- Actions panel for notifications

**Location:** `apps/web/components/ui-v3/organisms/journey-builder/step-configuration-panel.tsx`

---

## Drag and Drop

Uses `@dnd-kit` library for step reordering.

```typescript
// In canvas.tsx
<DndContext onDragEnd={handleDragEnd}>
  <SortableContext items={stepIds}>
    {steps.map(step => (
      <SortableStepCard key={step.id} step={step} />
    ))}
  </SortableContext>
</DndContext>

function handleDragEnd(event) {
  const { active, over } = event
  if (active.id !== over.id) {
    builder.reorderSteps(active.id, over.id)
  }
}
```

---

## Type Metadata

UI display information for step types, triggers, etc.

```typescript
// apps/web/types/journey.ts

const STEP_TYPE_META = {
  ANALYZE_CV: {
    label: "Analyze CV",
    description: "AI-powered resume analysis",
    icon: DocumentIcon,
    colorClass: "bg-blue-100 text-blue-700",
  },
  // ...
}

const TRIGGER_TYPE_META = {
  APPLICATION_RECEIVED: {
    label: "Application Received",
    description: "Triggers when new application is submitted",
  },
  // ...
}

const NOTIFICATION_CHANNEL_META = {
  EMAIL: {
    label: "Email",
    icon: EmailIcon,
    colorClass: "bg-blue-100 text-blue-700",
  },
  // ...
}
```

---

## Source Files

**Components:**

- `apps/web/components/ui-v3/organisms/journey-builder/`
- `apps/web/components/ui-v3/molecules/notification-*.tsx`
- `apps/web/components/ui-v3/molecules/actions-panel.tsx`

**State:**

- `apps/web/hooks/use-journey-builder.ts`

**Types:**

- `apps/web/types/journey.ts`

**Pages:**

- `apps/web/app/[locale]/dashboard/journeys/new/page.tsx`
- `apps/web/app/[locale]/dashboard/journeys/[journeyId]/edit/page.tsx`
