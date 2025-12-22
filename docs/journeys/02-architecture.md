# System Architecture

## Overview

The Journeys System spans both backend (NestJS API) and frontend (Next.js web app).

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │ Journey Builder │  │ useJourneyBuilder│  │   API Client   │  │
│  │   Components    │◄─│      Hook       │◄─│                 │  │
│  └─────────────────┘  └─────────────────┘  └────────┬────────┘  │
└────────────────────────────────────────────────────│────────────┘
                                                      │ HTTP
┌────────────────────────────────────────────────────▼────────────┐
│                          BACKEND                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   Controller    │──│   JourneysService│──│   Repository   │  │
│  └─────────────────┘  └─────────────────┘  └────────┬────────┘  │
│                              │                       │           │
│                              ▼                       ▼           │
│  ┌─────────────────────────────────────┐    ┌──────────────┐    │
│  │         Execution Engine            │    │  PostgreSQL  │    │
│  │  ┌──────────┐  ┌──────────────────┐ │    └──────────────┘    │
│  │  │ Listeners│  │ StepExecutors    │ │                         │
│  │  └──────────┘  └──────────────────┘ │                         │
│  └─────────────────────────────────────┘                         │
└──────────────────────────────────────────────────────────────────┘
```

---

## Backend Modules

### JourneysModule

Handles journey definition and CRUD operations.

| Component                 | Responsibility             |
| ------------------------- | -------------------------- |
| `JourneysController`      | REST API endpoints         |
| `JourneysService`         | Business logic, validation |
| `JourneysRepository`      | Database operations        |
| `JourneyEventsRepository` | Audit trail                |

**Location**: `apps/api/src/journeys/`

### ExecutionModule

Handles runtime execution of journeys.

| Component                 | Responsibility               |
| ------------------------- | ---------------------------- |
| `JourneyExecutionService` | Orchestrates execution       |
| `StepExecutionService`    | Executes individual steps    |
| `StepProgressionService`  | Determines next step         |
| `StepExecutorRegistry`    | Maps step types to executors |
| `JourneyTriggerListener`  | Listens for domain events    |
| `StepCompletedListener`   | Handles step completion      |
| `StepFailedListener`      | Handles step failures        |

**Location**: `apps/api/src/journeys/execution/`

---

## Frontend Architecture

### Component Hierarchy

```
JourneyEditorTemplate
├── JourneyBuilderCanvas
│   ├── TriggerBlock
│   │   └── NotificationList
│   ├── FlowConnector (with "add step" button)
│   ├── JourneyStepCard[]
│   │   └── NotificationList
│   └── StepTypeSelector (modal)
└── StepConfigurationPanel
    ├── TriggerConfiguration
    ├── StepConfiguration
    └── NotificationConfig (Email/Slack/Linear)
```

### State Management

`useJourneyBuilder` hook provides:

- Form state (`JourneyFormState`)
- Step management (add, update, delete, reorder)
- Notification management
- Trigger configuration

**Pattern**: useReducer with memoized callbacks

**Location**: `apps/web/hooks/use-journey-builder.ts`

---

## Data Flow

### Creating a Journey

```
User fills form
      │
      ▼
useJourneyBuilder updates formState
      │
      ▼
Submit: transformToCreateDto(formState)
      │
      ▼
apiClient.createJourney() ──► POST /journeys
      │                              │
      ▼                              ▼
JourneysController.create()    JourneysService.create()
      │                              │
      ▼                              ▼
                            JourneysRepository.create()
                                     │
                                     ▼
                               PostgreSQL (transaction)
                               - Journey
                               - JourneySteps
                               - JourneyStepNotifications
                               - JourneyJobPostings
```

### Executing a Journey

```
Application created
      │
      ▼
Emit ApplicationCreatedEvent
      │
      ▼
JourneyTriggerListener.handleApplicationCreated()
      │
      ▼
Find active journeys for job posting
      │
      ▼
JourneyExecutionService.startExecution()
      │
      ▼
Create JourneyExecution (PENDING)
      │
      ▼
Emit ExecuteStepEvent(firstStep)
      │
      ▼
StepExecutionListener handles event
      │
      ▼
Get executor from StepExecutorRegistry
      │
      ▼
executor.execute(context)
      │
      ├──► Success: emit JourneyStepCompletedEvent
      │              → StepCompletedListener → next step or complete
      │
      └──► Failure: emit JourneyStepFailedEvent
                    → StepFailedListener → retry or fail journey
```

---

## Design Patterns

| Pattern             | Usage                                     |
| ------------------- | ----------------------------------------- |
| **Strategy**        | Step executors implement `IStepExecutor`  |
| **Template Method** | `BaseStepExecutor` defines execution flow |
| **Repository**      | Data access abstraction                   |
| **Event-Driven**    | NestJS EventEmitter for decoupling        |
| **Reducer**         | Frontend state management                 |

---

## Source Files

**Backend:**

- `apps/api/src/journeys/journeys.module.ts`
- `apps/api/src/journeys/execution/execution.module.ts`

**Frontend:**

- `apps/web/components/ui-v3/organisms/journey-builder/`
- `apps/web/hooks/use-journey-builder.ts`
- `apps/web/templates/journey-editor-template.tsx`
