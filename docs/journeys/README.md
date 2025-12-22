# Journeys System Documentation

The Journeys System is an automation engine for orchestrating candidate processing workflows. It enables organizations to define multi-step hiring pipelines that execute automatically when applications are received.

---

## Quick Start

```bash
# 1. Create a journey
POST /api/organizations/{orgId}/journeys
{
  "name": "CV Screening",
  "triggerType": "APPLICATION_RECEIVED",
  "steps": [
    { "name": "Analyze Resume", "type": "ANALYZE_CV", "config": { "scoreThreshold": 70 } },
    { "name": "Complete", "type": "END", "config": {} }
  ]
}

# 2. Activate it
POST /api/organizations/{orgId}/journeys/{journeyId}/activate

# 3. Journey runs automatically on new applications
```

---

## Documentation Index

| Document                                                    | Description                                   |
| ----------------------------------------------------------- | --------------------------------------------- |
| [01 - Concepts](./01-concepts.md)                           | Journey, Step, Execution, Trigger definitions |
| [02 - Architecture](./02-architecture.md)                   | Backend + Frontend system design              |
| [03 - Data Model](./03-data-model.md)                       | Database entities & relationships             |
| [04 - Step Types](./04-step-types.md)                       | All step types with configurations            |
| [05 - Events & Triggers](./05-events-triggers.md)           | What starts journeys and internal events      |
| [06 - Executors](./06-executors.md)                         | Step executor implementations                 |
| [07 - Execution Engine](./07-execution-engine.md)           | Flow, retries, recovery                       |
| [08 - Frontend Architecture](./08-frontend-architecture.md) | Components & state management                 |
| [09 - API Contracts](./09-api-contracts.md)                 | Frontend-backend data contracts               |
| [10 - Extending](./10-extending.md)                         | How to add new step types                     |
| [11 - Notifications](./11-notifications.md)                 | Email, Slack, Linear notifications            |

---

## Key Features

- **Event-driven execution**: Journeys trigger on application events
- **Resilient processing**: Checkpoint/recovery, retries with backoff
- **Extensible design**: Add new step types via Strategy pattern
- **Visual builder**: Drag-and-drop frontend for journey creation
- **Notifications**: Email, Slack, Linear integrations

---

## Source Files

**Backend:**

- `apps/api/src/journeys/` - Main module
- `apps/api/src/journeys/execution/` - Execution engine
- `apps/api/prisma/schema.prisma` - Database models

**Frontend:**

- `apps/web/types/journey.ts` - TypeScript types
- `apps/web/hooks/use-journey-builder.ts` - State management
- `apps/web/components/ui-v3/organisms/journey-builder/` - UI components

---

_Last updated: December 2024_
