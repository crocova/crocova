# Step Executors

> **This document** explains the Strategy pattern used for step execution, how executors work, and details on each implemented executor.

---

## Table of Contents

- [Overview](#overview)
- [The IStepExecutor Interface](#the-istepexecutor-interface)
- [BaseStepExecutor (Template Method)](#basestepexecutor-template-method)
- [StepExecutorRegistry](#stepexecutorregistry)
- [Implemented Executors](#implemented-executors)
  - [AnalyzeCVExecutor](#analyzecvexecutor)
  - [EndStepExecutor](#endstepexecutor)
- [Step Execution Context](#step-execution-context)
- [Execution Result](#execution-result)

---

## Overview

The Journeys System uses the **Strategy Pattern** for step execution. Each step type (ANALYZE_CV, END, etc.) has a dedicated executor class that knows how to perform that action.

**Benefits:**

- **Open/Closed Principle:** Add new step types without modifying existing code
- **Single Responsibility:** Each executor handles one action type
- **Testability:** Executors can be unit tested in isolation
- **Flexibility:** Different configurations per step type

```mermaid
classDiagram
    class IStepExecutor {
        <<interface>>
        +execute(context) Promise~StepExecutionResult~
        +validateConfig(config) ConfigValidationResult
        +canRetry(error) boolean
        +getDefaultTimeout() number
        +getDescription() string
    }

    class BaseStepExecutor {
        <<abstract>>
        #logger: Logger
        #stepTypeName: string
        +execute(context) Promise~StepExecutionResult~
        #executeInternal(context)* Promise~StepExecutionResult~
        #success(output) StepExecutionResult
        #failure(code, message, retryable) StepExecutionResult
        #handleException(error) StepExecutionResult
    }

    class AnalyzeCVExecutor {
        #executeInternal(context)
        +validateConfig(config)
        +getDefaultTimeout()
        +getDescription()
    }

    class EndStepExecutor {
        #executeInternal(context)
        +validateConfig(config)
        +getDefaultTimeout()
        +getDescription()
    }

    class StepExecutorRegistry {
        -executors: Map
        +register(type, executor)
        +getExecutor(type) IStepExecutor
        +hasExecutor(type) boolean
        +getRegisteredTypes() JourneyStepType[]
    }

    IStepExecutor <|.. BaseStepExecutor
    BaseStepExecutor <|-- AnalyzeCVExecutor
    BaseStepExecutor <|-- EndStepExecutor
    StepExecutorRegistry o-- IStepExecutor
```

---

## The IStepExecutor Interface

**File:** `src/journeys/execution/interfaces/step-executor.interface.ts`

Every executor must implement this interface:

```typescript
export interface IStepExecutor {
  /**
   * Execute the step logic
   * MUST handle errors internally and return StepExecutionResult
   * MUST NOT throw exceptions
   */
  execute(context: StepExecutionContext): Promise<StepExecutionResult>

  /**
   * Validate step configuration at journey design time
   * Called when adding/updating a step
   */
  validateConfig(config: Record<string, unknown>): ConfigValidationResult

  /**
   * Determine if a step can be retried given the error
   * Some errors (e.g., validation) should not trigger retries
   */
  canRetry(error: StepError): boolean

  /**
   * Default timeout for this step type (in seconds)
   * Can be overridden per-step in configuration
   */
  getDefaultTimeout(): number

  /**
   * Human-readable description of what this step does
   * Used in UI and logs
   */
  getDescription(): string
}
```

**Key Contract:**

- `execute()` **must never throw** - always return a `StepExecutionResult`
- `validateConfig()` is called at design time, not execution time
- `canRetry()` allows step-specific retry logic

---

## BaseStepExecutor (Template Method)

**File:** `src/journeys/execution/executors/base-step-executor.ts`

The abstract base class implements the **Template Method** pattern, providing common functionality while delegating step-specific logic to subclasses.

```typescript
export abstract class BaseStepExecutor implements IStepExecutor {
  protected abstract readonly logger: Logger
  protected abstract readonly stepTypeName: string

  async execute(context: StepExecutionContext): Promise<StepExecutionResult> {
    // 1. Check for pre-cancellation
    if (context.abortSignal?.aborted) {
      return {
        success: false,
        output: {},
        error: {
          code: StepErrorCode.CANCELLED,
          message: "Step was cancelled before execution",
          retryable: false,
        },
      }
    }

    // 2. Log start
    this.logger.log(`Executing ${this.stepTypeName} step`, {
      stepExecutionId: context.stepExecutionId,
      stepName: context.step.name,
      retryAttempt: context.retryAttempt,
    })

    try {
      // 3. Validate configuration
      const validation = this.validateConfig(context.step.config)
      if (!validation.valid) {
        return {
          success: false,
          output: {},
          error: {
            code: StepErrorCode.CONFIGURATION_ERROR,
            message: `Invalid step configuration: ${validation.errors?.join(", ")}`,
            retryable: false,
          },
        }
      }

      // 4. Execute step-specific logic (subclass)
      const result = await this.executeInternal(context)

      // 5. Log completion
      this.logger.log(`${this.stepTypeName} step ${result.success ? "completed" : "failed"}`)

      return result
    } catch (error) {
      // 6. Convert exceptions to result
      return this.handleException(error)
    }
  }

  // Subclasses implement this
  protected abstract executeInternal(context: StepExecutionContext): Promise<StepExecutionResult>
}
```

### Helper Methods

The base class provides helpers for creating results:

```typescript
// Success result
protected success(output: Record<string, unknown>): StepExecutionResult {
  return { success: true, output }
}

// Async result (step continues in background)
protected async_(callbackId: string, output = {}): StepExecutionResult {
  return { success: true, output, isAsync: true, callbackId }
}

// Failure result
protected failure(
  code: StepErrorCode,
  message: string,
  retryable: boolean = false,
  details?: Record<string, unknown>
): StepExecutionResult {
  return {
    success: false,
    output: {},
    error: { code, message, retryable, details },
  }
}
```

### Exception Handling

The `handleException` method categorizes exceptions:

```typescript
protected handleException(error: unknown): StepExecutionResult {
  const message = error instanceof Error ? error.message.toLowerCase() : ''

  // Cancellation
  if (message.includes('cancel') || message.includes('abort')) {
    return this.failure(StepErrorCode.CANCELLED, error.message, false)
  }

  // Timeout
  if (message.includes('timeout') || message.includes('timed out')) {
    return this.failure(StepErrorCode.TIMEOUT, error.message, true)
  }

  // Network errors
  if (message.includes('network') || message.includes('econnrefused')) {
    return this.failure(StepErrorCode.NETWORK_ERROR, error.message, true)
  }

  // Rate limiting
  if (message.includes('rate limit') || message.includes('429')) {
    return this.failure(StepErrorCode.RATE_LIMITED, error.message, true)
  }

  // Unknown error
  return this.failure(StepErrorCode.INTERNAL_ERROR, error.message, false)
}
```

---

## StepExecutorRegistry

**File:** `src/journeys/execution/executors/step-executor-registry.ts`

The registry maps step types to executors and provides lookup:

```typescript
@Injectable()
export class StepExecutorRegistry implements OnModuleInit {
  private readonly executors = new Map<JourneyStepType, IStepExecutor>()

  constructor(
    private readonly analyzeCVExecutor: AnalyzeCVExecutor,
    private readonly endStepExecutor: EndStepExecutor
  ) {}

  onModuleInit() {
    // Register executors on startup
    this.register(JourneyStepType.ANALYZE_CV, this.analyzeCVExecutor)
    this.register(JourneyStepType.END, this.endStepExecutor)
  }

  register(type: JourneyStepType, executor: IStepExecutor): void {
    this.executors.set(type, executor)
  }

  getExecutor(type: JourneyStepType): IStepExecutor {
    const executor = this.executors.get(type)
    if (!executor) {
      throw new Error(`No executor registered for step type: ${type}`)
    }
    return executor
  }

  hasExecutor(type: JourneyStepType): boolean {
    return this.executors.has(type)
  }
}
```

### Usage in StepExecutionService

```typescript
async executeStep(stepExecution, context): Promise<StepExecutionResult> {
  // Get the appropriate executor
  const executor = this.registry.getExecutor(context.step.type)

  // Execute with timeout
  return this.executeWithTimeout(executor, context)
}
```

---

## Implemented Executors

### AnalyzeCVExecutor

**File:** `src/journeys/execution/executors/analyze-cv.executor.ts`

Analyzes candidate resumes against job requirements using AI.

#### Configuration

```typescript
interface AnalyzeCVStepConfig {
  /** Minimum score threshold (0-100) to pass */
  scoreThreshold?: number // Default: 70

  /** Criteria to evaluate */
  criteria?: string[] // Default: ["experience", "skills", "education"]

  /** Custom prompt for AI analysis */
  customPrompt?: string

  /** Language for analysis output */
  language?: string
}
```

#### Output

```typescript
interface AnalyzeCVStepOutput {
  /** Overall match score (0-100) */
  score: number

  /** Did the candidate pass the threshold? */
  passed: boolean

  /** Breakdown by criteria */
  criteriaScores?: Record<string, number>

  /** AI-generated summary */
  summary: string

  /** Key strengths identified */
  strengths?: string[]

  /** Areas of concern */
  concerns?: string[]

  /** Analysis timestamp */
  analyzedAt: string
}
```

#### Example Output

```json
{
  "score": 85,
  "passed": true,
  "criteriaScores": {
    "experience": 90,
    "skills": 85,
    "education": 80
  },
  "summary": "Candidate has strong experience in backend development...",
  "strengths": ["5+ years experience", "Relevant tech stack"],
  "concerns": null,
  "analyzedAt": "2024-01-15T10:30:00Z"
}
```

#### Validation

```typescript
validateConfig(config: Record<string, unknown>): ConfigValidationResult {
  const errors: string[] = []

  if (config.scoreThreshold !== undefined) {
    const threshold = config.scoreThreshold as number
    if (typeof threshold !== 'number' || threshold < 0 || threshold > 100) {
      errors.push('scoreThreshold must be a number between 0 and 100')
    }
  }

  if (config.criteria !== undefined) {
    if (!Array.isArray(config.criteria)) {
      errors.push('criteria must be an array of strings')
    }
  }

  return { valid: errors.length === 0, errors }
}
```

#### Default Timeout

`60 seconds` - CV analysis can take time with large resumes.

---

### EndStepExecutor

**File:** `src/journeys/execution/executors/end-step.executor.ts`

Marks the journey as complete. This is a terminal step.

#### Configuration

```typescript
// No configuration needed
interface EndStepConfig {}
```

#### Output

```typescript
{
  completedAt: string // ISO timestamp
}
```

#### Behavior

- Always succeeds
- Records completion timestamp
- Signals to the engine that no more steps should execute

#### Default Timeout

`5 seconds` - End step is instant.

---

## Step Execution Context

The context provided to executors contains everything needed for execution:

```typescript
interface StepExecutionContext {
  /** Unique step execution ID */
  stepExecutionId: string

  /** Journey execution ID */
  executionId: string

  /** Step definition */
  step: {
    id: string
    type: JourneyStepType
    name: string
    config: Record<string, unknown>
    timeoutSeconds: number | null
    maxRetries: number
    retryDelayMs: number
  }

  /** Input data from previous steps / trigger */
  input: Record<string, unknown>

  /** Accumulated context from journey execution */
  journeyContext: Record<string, unknown>

  /** Application being processed */
  application: {
    id: string
    applicantId: string
    jobPostingId: string
    organizationId: string
    status: string
    resumeUrl?: string
    formResponses: Record<string, unknown>
  }

  /** Current retry attempt (0-indexed) */
  retryAttempt: number

  /** AbortSignal for timeout/cancellation */
  abortSignal?: AbortSignal
}
```

### Using AbortSignal

Executors should check for cancellation:

```typescript
protected async executeInternal(context: StepExecutionContext) {
  // Check before starting
  if (context.abortSignal?.aborted) {
    throw new Error('Cancelled')
  }

  // For long operations, check periodically
  for (const item of items) {
    if (context.abortSignal?.aborted) {
      throw new Error('Cancelled')
    }
    await processItem(item)
  }

  // Or listen to abort event
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(resolve, 5000)

    if (context.abortSignal) {
      context.abortSignal.addEventListener('abort', () => {
        clearTimeout(timeout)
        reject(new Error('Cancelled'))
      })
    }
  })
}
```

---

## Execution Result

Every executor returns a `StepExecutionResult`:

```typescript
interface StepExecutionResult {
  /** Whether the step succeeded */
  success: boolean

  /** Output data (added to journey context) */
  output: Record<string, unknown>

  /** Error details if failed */
  error?: StepError

  /** For async steps: execution continues in background */
  isAsync?: boolean

  /** For async steps: callback identifier */
  callbackId?: string
}

interface StepError {
  code: StepErrorCode
  message: string
  details?: Record<string, unknown>
  retryable: boolean
  originalError?: Error
}
```

### Success Example

```typescript
return {
  success: true,
  output: {
    score: 85,
    passed: true,
    summary: "Strong candidate",
  },
}
```

### Failure Example

```typescript
return {
  success: false,
  output: {},
  error: {
    code: StepErrorCode.VALIDATION_ERROR,
    message: "Application does not have a resume attached",
    retryable: false,
    details: { applicationId: "app-123" },
  },
}
```

### Async Example

```typescript
return {
  success: true,
  output: { callInitiated: true },
  isAsync: true,
  callbackId: "callback-uuid",
}
```

---

## Related Documents

- [04 - Execution Engine](./04-execution-engine.md) - How executors are called
- [07 - Retry & Error Handling](./07-retry-error-handling.md) - Error codes and retry logic
- [10 - Extending Journeys](./10-extending-journeys.md) - Adding new step types

---

## Source Files

- `src/journeys/execution/interfaces/step-executor.interface.ts` - Interface definition
- `src/journeys/execution/executors/base-step-executor.ts` - Base class
- `src/journeys/execution/executors/step-executor-registry.ts` - Registry
- `src/journeys/execution/executors/analyze-cv.executor.ts` - CV analysis
- `src/journeys/execution/executors/end-step.executor.ts` - End step

---

_Last updated: December 2024_
