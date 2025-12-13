# System Architecture

> **This document** explains the overall architecture of the Journeys System, including module organization, design patterns, and service responsibilities.

---

## Table of Contents

- [Directory Structure](#directory-structure)
- [Module Organization](#module-organization)
- [Design Patterns](#design-patterns)
- [Service Responsibilities](#service-responsibilities)
- [Dependency Graph](#dependency-graph)
- [Key Architectural Decisions](#key-architectural-decisions)

---

## Directory Structure

```
src/journeys/
├── journeys.module.ts              # Root module - orchestrates sub-modules
├── controllers/
│   ├── journeys.controller.ts      # Journey CRUD endpoints
│   └── journey-executions.controller.ts  # Execution management endpoints
├── services/
│   ├── journeys.service.ts         # Journey lifecycle & step management
│   └── journey-events.service.ts   # Audit trail logging
├── repositories/
│   ├── journeys.repository.ts      # Journey persistence
│   ├── journey-executions.repository.ts  # Execution persistence
│   ├── step-executions.repository.ts     # Step execution persistence
│   └── journey-events.repository.ts      # Event log persistence
├── dtos/
│   ├── create-journey.dto.ts       # Create journey request
│   ├── update-journey.dto.ts       # Update journey request
│   ├── journey.dto.ts              # Journey response shapes
│   ├── journey-step.dto.ts         # Step DTOs
│   ├── journey-execution.dto.ts    # Execution DTOs
│   └── ...                         # Other DTOs
├── utils/
│   └── fractional-index.util.ts    # Step ordering utilities
└── execution/                      # ⭐ Execution Engine Sub-module
    ├── execution.module.ts         # Execution engine configuration
    ├── services/
    │   ├── journey-execution.service.ts   # Main orchestrator
    │   ├── step-execution.service.ts      # Individual step runner
    │   ├── branching-resolver.service.ts  # Next-step logic
    │   ├── execution-context.service.ts   # Context management
    │   └── retry-strategy.service.ts      # Retry timing calculations
    ├── executors/
    │   ├── base-step-executor.ts          # Abstract base class
    │   ├── step-executor-registry.ts      # Executor lookup
    │   ├── analyze-cv.executor.ts         # CV analysis implementation
    │   └── end-step.executor.ts           # Journey termination
    ├── listeners/
    │   ├── journey-trigger.listener.ts    # Listens for trigger events
    │   └── step-progression.listener.ts   # Handles step completion events
    ├── events/
    │   ├── journey-execution.events.ts    # Execution event definitions
    │   └── domain-events.ts               # Domain event definitions
    ├── interfaces/
    │   ├── step-executor.interface.ts     # IStepExecutor contract
    │   └── branching.interface.ts         # Branching types
    └── errors/
        └── step-errors.ts                 # Error code definitions
```

---

## Module Organization

The Journeys System is organized into two NestJS modules:

### JourneysModule (Root)

**File:** `src/journeys/journeys.module.ts`

The root module handles journey **definition and management** - CRUD operations, step configuration, status lifecycle.

```typescript
@Module({
  imports: [
    forwardRef(() => OrganizationsModule),
    ExecutionModule, // ← Sub-module for execution
  ],
  controllers: [JourneysController, JourneyExecutionsController],
  providers: [
    JourneysService,
    JourneysRepository,
    JourneyEventsService,
    JourneyEventsRepository,
    JourneyExecutionsRepository,
    StepExecutionsRepository,
  ],
  exports: [JourneysService, JourneyExecutionsRepository, StepExecutionsRepository],
})
export class JourneysModule {}
```

**Responsibilities:**

- Journey CRUD operations
- Step management (add, update, delete, reorder)
- Status transitions (draft → active → paused → archived)
- Audit event logging
- Job posting associations

### ExecutionModule (Sub-module)

**File:** `src/journeys/execution/execution.module.ts`

The execution module handles **runtime orchestration** - actually running journeys when triggered.

```typescript
@Module({
  imports: [
    PrismaModule,
    forwardRef(() => OrganizationsModule),
    forwardRef(() => ApplicationsModule),
    EventEmitterModule.forRoot({
      wildcard: true,
      maxListeners: 10,
      verboseMemoryLeak: true,
    }),
  ],
  providers: [
    // Repositories
    JourneyExecutionsRepository,
    StepExecutionsRepository,
    JourneysRepository,
    JourneyEventsRepository,

    // Core Services
    JourneyExecutionService,
    StepExecutionService,
    BranchingResolverService,
    ExecutionContextService,
    RetryStrategyService,
    JourneyEventsService,

    // Executors
    StepExecutorRegistry,
    AnalyzeCVExecutor,
    EndStepExecutor,

    // Event Listeners
    JourneyTriggerListener,
    StepProgressionListener,
  ],
  exports: [
    JourneyExecutionService,
    StepExecutionService,
    StepExecutorRegistry,
    JourneyExecutionsRepository,
    StepExecutionsRepository,
  ],
})
export class ExecutionModule implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    // Recover orphaned executions on startup
    setTimeout(() => {
      this.journeyExecutionService.recoverOrphanedExecutions()
    }, 5000)
  }
}
```

**Responsibilities:**

- Journey execution orchestration
- Step-by-step processing
- Branching logic resolution
- Retry strategy implementation
- Timeout handling with AbortController
- Orphan execution recovery on startup
- Event emission and handling

---

## Design Patterns

### 1. Strategy Pattern (Step Executors)

Different step types require different execution logic. The **Strategy Pattern** allows adding new step types without modifying the core execution engine.

```mermaid
classDiagram
    class IStepExecutor {
        <<interface>>
        +execute(context) StepExecutionResult
        +validateConfig(config) ConfigValidationResult
        +canRetry(error) boolean
        +getDefaultTimeout() number
        +getDescription() string
    }

    class BaseStepExecutor {
        <<abstract>>
        #executeInternal(context)*
        +execute(context)
        #success(output)
        #failure(code, message)
    }

    class AnalyzeCVExecutor {
        #executeInternal(context)
    }

    class EndStepExecutor {
        #executeInternal(context)
    }

    class StepExecutorRegistry {
        -executors: Map
        +get(stepType) IStepExecutor
        +register(stepType, executor)
    }

    IStepExecutor <|.. BaseStepExecutor
    BaseStepExecutor <|-- AnalyzeCVExecutor
    BaseStepExecutor <|-- EndStepExecutor
    StepExecutorRegistry --> IStepExecutor
```

**Benefits:**

- Open/Closed Principle - extend without modifying
- Single Responsibility - each executor handles one step type
- Easy testing - mock executors independently

### 2. Template Method Pattern (Base Executor)

The `BaseStepExecutor` class implements the Template Method pattern, providing a skeleton algorithm while allowing subclasses to override specific steps.

```typescript
// Base class provides the template
abstract class BaseStepExecutor implements IStepExecutor {
  async execute(context: StepExecutionContext): Promise<StepExecutionResult> {
    // 1. Check for cancellation
    if (context.abortSignal?.aborted) {
      return { success: false, error: { code: "CANCELLED" } }
    }

    // 2. Validate configuration
    const validation = this.validateConfig(context.step.config)
    if (!validation.valid) {
      return { success: false, error: { code: "CONFIGURATION_ERROR" } }
    }

    // 3. Execute step-specific logic (implemented by subclass)
    try {
      return await this.executeInternal(context)
    } catch (error) {
      return this.handleException(error)
    }
  }

  // Subclasses implement this
  protected abstract executeInternal(context: StepExecutionContext): Promise<StepExecutionResult>
}
```

**Benefits:**

- Consistent error handling across all executors
- Automatic cancellation checking
- Automatic configuration validation
- Subclasses focus only on business logic

### 3. Repository Pattern (Data Access)

All database operations go through repository classes, decoupling the domain logic from Prisma.

```
Controller → Service → Repository → Prisma → Database
```

**Repositories:**
| Repository | Responsibility |
|------------|----------------|
| `JourneysRepository` | Journey CRUD, step management |
| `JourneyExecutionsRepository` | Execution records |
| `StepExecutionsRepository` | Step execution records |
| `JourneyEventsRepository` | Audit log entries |

### 4. Event-Driven Architecture

The system uses NestJS EventEmitter for loose coupling between components:

```mermaid
graph LR
    subgraph "Event Publishers"
        APP[ApplicationsModule]
        JES[JourneyExecutionService]
    end

    subgraph "Event Bus"
        EE[EventEmitter]
    end

    subgraph "Event Listeners"
        JTL[JourneyTriggerListener]
        SPL[StepProgressionListener]
    end

    APP -->|ApplicationCreatedEvent| EE
    JES -->|StepCompletedEvent| EE
    EE --> JTL
    EE --> SPL
```

**Key Events:**

| Event                      | Trigger                   | Handler                   |
| -------------------------- | ------------------------- | ------------------------- |
| `application.created`      | New application submitted | `JourneyTriggerListener`  |
| `execution.step.completed` | Step finishes             | `StepProgressionListener` |
| `execution.started`        | Execution begins          | Logging                   |
| `execution.completed`      | Journey finishes          | Cleanup                   |

**MVP Limitation:** EventEmitter is in-memory only. Production would use Bull/Redis for durability.

---

## Service Responsibilities

### JourneysService

**File:** `src/journeys/services/journeys.service.ts`

The main service for journey management operations.

| Method           | Description                             |
| ---------------- | --------------------------------------- |
| `create()`       | Create a new journey with steps         |
| `findAll()`      | List journeys with pagination/filtering |
| `findById()`     | Get journey with full details           |
| `update()`       | Update journey metadata                 |
| `delete()`       | Soft-delete a journey                   |
| `activate()`     | Transition to ACTIVE status             |
| `pause()`        | Transition to PAUSED status             |
| `archive()`      | Transition to ARCHIVED status           |
| `restore()`      | Restore archived journey to DRAFT       |
| `duplicate()`    | Clone a journey                         |
| `addStep()`      | Add a step to a journey                 |
| `updateStep()`   | Modify step configuration               |
| `deleteStep()`   | Remove a step                           |
| `reorderSteps()` | Change step order                       |

### JourneyExecutionService

**File:** `src/journeys/execution/services/journey-execution.service.ts`

The main orchestrator for running journeys.

| Method                        | Description                      |
| ----------------------------- | -------------------------------- |
| `startExecution()`            | Begin a new journey execution    |
| `processAllSteps()`           | Iterative loop through all steps |
| `completeExecution()`         | Mark execution as completed      |
| `failExecution()`             | Mark execution as failed         |
| `cancelExecution()`           | Cancel a running execution       |
| `pauseExecution()`            | Pause a running execution        |
| `resumeExecution()`           | Resume a paused execution        |
| `recoverOrphanedExecutions()` | Recover interrupted executions   |

### StepExecutionService

**File:** `src/journeys/execution/services/step-execution.service.ts`

Handles individual step execution with isolation.

| Method                  | Description                       |
| ----------------------- | --------------------------------- |
| `executeStep()`         | Run a single step with retries    |
| `executeWithTimeout()`  | Apply timeout via AbortController |
| `recordStepExecution()` | Persist step results              |

### BranchingResolverService

**File:** `src/journeys/execution/services/branching-resolver.service.ts`

Determines the next step based on execution results.

| Method               | Description                      |
| -------------------- | -------------------------------- |
| `resolveNextStep()`  | Get next step ID based on result |
| `getSuccessBranch()` | Follow success path              |
| `getFailureBranch()` | Follow failure path              |
| `getLinearNext()`    | Follow order index               |

### RetryStrategyService

**File:** `src/journeys/execution/services/retry-strategy.service.ts`

Calculates retry timing with exponential backoff.

| Method                | Description                   |
| --------------------- | ----------------------------- |
| `shouldRetry()`       | Check if retry is appropriate |
| `getNextRetryDelay()` | Calculate backoff delay       |

---

## Dependency Graph

```mermaid
graph TB
    subgraph "Controllers"
        JC[JourneysController]
        JEC[JourneyExecutionsController]
    end

    subgraph "Services"
        JS[JourneysService]
        JES[JourneyExecutionService]
        SES[StepExecutionService]
        BRS[BranchingResolverService]
        ECS[ExecutionContextService]
        RSS[RetryStrategyService]
        JEVS[JourneyEventsService]
    end

    subgraph "Executors"
        SER[StepExecutorRegistry]
        ACE[AnalyzeCVExecutor]
        ESE[EndStepExecutor]
    end

    subgraph "Repositories"
        JR[JourneysRepository]
        JER[JourneyExecutionsRepository]
        SXER[StepExecutionsRepository]
        JEVR[JourneyEventsRepository]
    end

    subgraph "External"
        EE[EventEmitter]
        PR[PrismaService]
    end

    JC --> JS
    JEC --> JES

    JS --> JR
    JS --> JEVS

    JES --> JER
    JES --> SES
    JES --> BRS
    JES --> ECS
    JES --> EE

    SES --> SER
    SES --> SXER
    SES --> RSS

    SER --> ACE
    SER --> ESE

    BRS --> JR

    JEVS --> JEVR

    JR --> PR
    JER --> PR
    SXER --> PR
    JEVR --> PR
```

---

## Key Architectural Decisions

### 1. Iterative vs Recursive Execution

**Decision:** Use iterative `while` loop instead of recursion for step processing.

**Reason:** Prevents stack overflow on long journeys. A journey with 100 steps would cause deep recursion.

```typescript
// ✅ Current: Iterative
async processAllSteps(executionId: string): Promise<void> {
  while (true) {
    const nextStep = await this.getNextStep(executionId)
    if (!nextStep) break
    await this.executeStep(executionId, nextStep)
  }
}

// ❌ Avoided: Recursive
async processStep(executionId: string): Promise<void> {
  await this.executeCurrentStep(executionId)
  await this.processStep(executionId)  // Stack grows!
}
```

### 2. Checkpointing Before Each Step

**Decision:** Save execution state to database before each step starts.

**Reason:** Enables crash recovery. If server dies mid-execution, orphan recovery can resume from last checkpoint.

### 3. AbortController for Timeouts

**Decision:** Use `AbortController` with `AbortSignal` for timeout handling.

**Reason:** Allows cooperative cancellation - executors can check `context.abortSignal.aborted` and clean up gracefully.

### 4. Soft Deletes Everywhere

**Decision:** Use `deletedAt` timestamps instead of hard deletes.

**Reason:** Preserves audit history and allows recovery from accidental deletions.

### 5. Fractional Indexing for Step Order

**Decision:** Use lexicographic fractional indexes instead of integer positions.

**Reason:** Enables O(1) insertions and reordering without renumbering all steps. See [03-fractional-indexing.md](./03-fractional-indexing.md).

---

## Related Documents

- [02 - Data Model](./02-data-model.md) - Entity details
- [04 - Execution Engine](./04-execution-engine.md) - Execution flow details
- [05 - Step Executors](./05-step-executors.md) - Executor implementation
- [10 - Extending Journeys](./10-extending-journeys.md) - Adding new step types

---

_Last updated: December 2024_
