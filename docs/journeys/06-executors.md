# Step Executors

Executors implement the logic for each step type using the **Strategy Pattern**.

---

## IStepExecutor Interface

All executors implement this interface:

```typescript
interface IStepExecutor {
  execute(context: StepExecutionContext): Promise<StepExecutionResult>
  validateConfig(config: unknown): ConfigValidationResult
  canRetry(error: StepError): boolean
  getDefaultTimeout(): number // In seconds
  getDescription(): string
}
```

---

## StepExecutionContext

Input provided to every executor:

```typescript
interface StepExecutionContext {
  stepExecutionId: string
  executionId: string
  step: {
    id: string
    type: JourneyStepType
    name: string
    config: Record<string, unknown>
    timeoutSeconds: number | null
    maxRetries: number
    retryDelayMs: number
  }
  input: Record<string, unknown>
  journeyContext: Record<string, unknown> // Previous step outputs
  application: {
    id: string
    applicantId: string
    jobPostingId: string
    organizationId: string
    status: string
    resumeUrl?: string
    formResponses: Record<string, unknown>
  }
  retryAttempt: number
  abortSignal?: AbortSignal // For timeout/cancellation
}
```

---

## StepExecutionResult

Output from every executor:

```typescript
interface StepExecutionResult {
  success: boolean
  output: Record<string, unknown>
  error?: StepError
  isAsync?: boolean // For async steps
  callbackId?: string // For async steps
}

interface StepError {
  code: StepErrorCode
  message: string
  retryable: boolean
  details?: unknown
}
```

---

## BaseStepExecutor

Abstract base class using **Template Method Pattern**:

```typescript
abstract class BaseStepExecutor implements IStepExecutor {
  // Template method - calls executeInternal
  async execute(context: StepExecutionContext): Promise<StepExecutionResult>

  // Subclasses implement these
  protected abstract executeInternal(context): Promise<StepExecutionResult>
  abstract validateConfig(config): ConfigValidationResult
  abstract getDefaultTimeout(): number
  abstract getDescription(): string

  // Helper methods for subclasses
  protected success(output): StepExecutionResult
  protected failure(code, message, retryable): StepExecutionResult
  protected async_(callbackId, output): StepExecutionResult
  protected handleException(error): StepExecutionResult

  canRetry(error): boolean // Checks retryable codes
}
```

---

## Error Codes

```typescript
enum StepErrorCode {
  // Retryable
  TIMEOUT = "TIMEOUT"
  EXTERNAL_SERVICE_ERROR = "EXTERNAL_SERVICE_ERROR"
  RATE_LIMITED = "RATE_LIMITED"
  NETWORK_ERROR = "NETWORK_ERROR"

  // Non-retryable
  VALIDATION_ERROR = "VALIDATION_ERROR"
  CONFIGURATION_ERROR = "CONFIGURATION_ERROR"
  CANCELLED = "CANCELLED"

  // System errors
  INTERNAL_ERROR = "INTERNAL_ERROR"
  UNKNOWN_ERROR = "UNKNOWN_ERROR"
}
```

---

## AnalyzeCVExecutor

Analyzes resumes using Anthropic Claude.

```typescript
class AnalyzeCVExecutor extends BaseStepExecutor {
  getDefaultTimeout(): number {
    return 60
  }
  getDescription(): string {
    return "Analyze CV using AI"
  }

  async executeInternal(context): Promise<StepExecutionResult> {
    // 1. Get resume (S3 URL or formResponses fallback)
    // 2. Parse PDF with pdf-parse
    // 3. Call Anthropic Claude API
    // 4. Parse and validate response
    // 5. Return analysis with score
  }
}
```

**Key Features:**

- Uses `claude-3-5-haiku` model
- Falls back to stub when API key not configured
- Supports cancellation via `AbortSignal`
- Retryable on API errors

---

## EndStepExecutor

Marks journey completion.

```typescript
class EndStepExecutor extends BaseStepExecutor {
  getDefaultTimeout(): number {
    return 5
  }
  getDescription(): string {
    return "Mark journey as complete"
  }

  async executeInternal(context): Promise<StepExecutionResult> {
    return this.success({
      message: "Journey completed successfully",
      completedAt: new Date().toISOString(),
    })
  }

  canRetry(): boolean {
    return false
  } // Never retry
}
```

---

## StepExecutorRegistry

Maps step types to executor instances:

```typescript
@Injectable()
class StepExecutorRegistry implements OnModuleInit {
  private readonly executors = new Map<JourneyStepType, IStepExecutor>()

  onModuleInit() {
    this.register(JourneyStepType.ANALYZE_CV, this.analyzeCVExecutor)
    this.register(JourneyStepType.END, this.endStepExecutor)
  }

  getExecutor(type: JourneyStepType): IStepExecutor
  hasExecutor(type: JourneyStepType): boolean
  getRegisteredTypes(): JourneyStepType[]

  // Used during journey activation
  validateStepTypes(types): { valid: boolean; missingTypes: string[] }
}
```

**Dependency Injection:** Executors are registered via NestJS DI, making it easy to add new types.

---

## Adding a New Executor

1. Create executor class extending `BaseStepExecutor`
2. Implement required methods
3. Register in `StepExecutorRegistry.onModuleInit()`
4. Add enum value to `JourneyStepType`

→ See [10-extending.md](./10-extending.md) for full guide

---

## Source Files

- **Interface**: `apps/api/src/journeys/execution/interfaces/step-executor.interface.ts`
- **Base class**: `apps/api/src/journeys/execution/executors/base-step-executor.ts`
- **Registry**: `apps/api/src/journeys/execution/executors/step-executor-registry.ts`
- **Implementations**: `apps/api/src/journeys/execution/executors/*.executor.ts`
