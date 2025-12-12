# Journeys System Documentation

> **The Journeys System** is an automation engine for orchestrating candidate processing workflows in the Crocova hiring platform. It enables organizations to define multi-step hiring pipelines that execute automatically when applications are received.

---

## Table of Contents

- [What is the Journeys System?](#what-is-the-journeys-system)
- [Key Concepts](#key-concepts)
- [Architecture at a Glance](#architecture-at-a-glance)
- [Quick Start](#quick-start)
- [Documentation Index](#documentation-index)
- [Key Features](#key-features)

---

## What is the Journeys System?

The Journeys System allows organizations to create **automated hiring workflows** that process job applications through configurable steps. Think of it as a visual programming language for hiring processes:

```
Application Received → Analyze CV → Pass? → Schedule Interview → Notify Hiring Manager
                                    ↓
                              Reject Email → End
```

### Use Cases

- **Automated CV Screening**: Analyze resumes against job requirements using AI
- **Multi-Stage Interviews**: Orchestrate AI-powered screening calls and video interviews
- **Conditional Routing**: Route candidates to different paths based on qualifications
- **Automated Notifications**: Send emails/SMS at each stage
- **Hiring Manager Alerts**: Notify team members when candidates reach key milestones

---

## Key Concepts

### Journey

A **Journey** is a reusable workflow template that defines the steps an application goes through. Journeys have:

- **Status**: `DRAFT` → `ACTIVE` → `PAUSED` → `ARCHIVED`
- **Trigger**: What starts the journey (e.g., new application received)
- **Steps**: The sequence of actions to perform
- **Version**: Incremented on each change for tracking

### Step

A **Step** is a single action within a journey. Steps can:

- Execute logic (analyze CV, make AI call)
- Branch based on success/failure
- Configure timeouts and retries
- Trigger notifications

**Current Step Types:**
| Type | Description |
|------|-------------|
| `ANALYZE_CV` | AI-powered resume analysis |
| `AI_SCREEN_CALL` | Automated phone screening (planned) |
| `AI_SCREEN_VIDEO` | Video interview analysis (planned) |
| `HIRING_MANAGER_SCREEN` | Human review step (planned) |
| `END` | Marks journey completion |

### Execution

An **Execution** is a running instance of a journey for a specific application. It tracks:

- Current progress (which step is running)
- Accumulated context (outputs from previous steps)
- Status: `PENDING` → `RUNNING` → `COMPLETED` / `FAILED` / `CANCELLED`

### Trigger

A **Trigger** defines when a journey starts:

| Trigger Type                 | Description                              |
| ---------------------------- | ---------------------------------------- |
| `APPLICATION_RECEIVED`       | Starts when new application is submitted |
| `APPLICATION_STATUS_CHANGED` | Starts when application status changes   |
| `MANUAL`                     | Started explicitly via API               |

---

## Architecture at a Glance

```mermaid
graph TB
    subgraph "Entry Points"
        API[REST API]
        EVT[Domain Events]
    end

    subgraph "Journeys Module"
        JC[JourneysController]
        JS[JourneysService]
        JR[JourneysRepository]
    end

    subgraph "Execution Engine"
        TL[TriggerListener]
        JES[JourneyExecutionService]
        SES[StepExecutionService]
        BR[BranchingResolver]
    end

    subgraph "Step Executors"
        REG[ExecutorRegistry]
        CV[AnalyzeCVExecutor]
        END[EndStepExecutor]
    end

    subgraph "Data Layer"
        DB[(PostgreSQL)]
    end

    API --> JC
    EVT --> TL
    JC --> JS
    JS --> JR
    TL --> JES
    JES --> SES
    JES --> BR
    SES --> REG
    REG --> CV
    REG --> END
    JR --> DB
```

---

## Quick Start

### Creating a Journey (API)

```bash
# 1. Create a new journey
POST /api/organizations/{orgId}/journeys
{
  "name": "CV Screening Pipeline",
  "description": "Automatically screen CVs for engineering roles",
  "triggerType": "APPLICATION_RECEIVED",
  "triggerConfig": {},
  "steps": [
    {
      "name": "Analyze Resume",
      "type": "ANALYZE_CV",
      "config": {
        "scoreThreshold": 70,
        "criteria": ["experience", "skills", "education"]
      }
    },
    {
      "name": "Complete",
      "type": "END",
      "config": {}
    }
  ]
}

# 2. Activate the journey
POST /api/organizations/{orgId}/journeys/{journeyId}/activate

# 3. Journey now runs automatically when applications are received!
```

### Understanding Execution Context

Each step receives context from previous steps:

```typescript
// Context passed to step executor
{
  trigger: {
    source: "APPLICATION_RECEIVED",
    triggeredAt: "2024-01-15T10:30:00Z"
  },
  application: {
    id: "app-123",
    applicantId: "user-456",
    jobPostingId: "job-789",
    resumeUrl: "https://...",
    status: "PENDING"
  },
  steps: {
    "analyze-resume": {
      output: {
        score: 85,
        passed: true,
        strengths: ["5+ years experience", "Relevant skills"]
      }
    }
  }
}
```

---

## Documentation Index

| Document                                                    | Description                                |
| ----------------------------------------------------------- | ------------------------------------------ |
| [01 - Architecture](./01-architecture.md)                   | System structure, modules, design patterns |
| [02 - Data Model](./02-data-model.md)                       | Entities, relationships, database schema   |
| [03 - Fractional Indexing](./03-fractional-indexing.md)     | How step ordering works                    |
| [04 - Execution Engine](./04-execution-engine.md)           | Journey execution flow & lifecycle         |
| [05 - Step Executors](./05-step-executors.md)               | Executor pattern & implementations         |
| [06 - Branching Logic](./06-branching-logic.md)             | Success/failure paths, DAG validation      |
| [07 - Retry & Error Handling](./07-retry-error-handling.md) | Error codes, retry strategies              |
| [08 - Events & Context](./08-events-context.md)             | Event system, context management           |
| [09 - API Reference](./09-api-reference.md)                 | REST API endpoints                         |
| [10 - Extending Journeys](./10-extending-journeys.md)       | Adding new step types                      |

---

## Key Features

### Resilient Execution

- **Checkpointing**: Progress saved before each step for crash recovery
- **Orphan Recovery**: Interrupted executions resume on server restart
- **Retry Logic**: Automatic retries with exponential backoff

### Flexible Branching

- **Success Paths**: Route to specific steps on success
- **Failure Paths**: Handle errors with dedicated recovery flows
- **Linear Flow**: Steps execute in order by default

### Extensible Design

- **Strategy Pattern**: Add new step types without modifying core engine
- **Plugin Architecture**: Executors registered via dependency injection
- **Event-Driven**: Decouple components via domain events

### Production-Ready

- **Audit Trail**: All actions logged with timestamps
- **Soft Deletes**: Safe deletion with history preservation
- **Version Tracking**: Journey changes tracked for debugging

---

## Source Files

Key entry points for developers:

| File                                                           | Purpose                       |
| -------------------------------------------------------------- | ----------------------------- |
| `src/journeys/journeys.module.ts`                              | Root module                   |
| `src/journeys/execution/execution.module.ts`                   | Execution engine module       |
| `src/journeys/services/journeys.service.ts`                    | Journey CRUD operations       |
| `src/journeys/execution/services/journey-execution.service.ts` | Execution orchestration       |
| `src/journeys/execution/executors/`                            | Step executor implementations |

---

## Next Steps

1. **Understanding the Architecture** → [01-architecture.md](./01-architecture.md)
2. **Learning the Data Model** → [02-data-model.md](./02-data-model.md)
3. **Adding New Step Types** → [10-extending-journeys.md](./10-extending-journeys.md)

---

_Last updated: December 2024_
