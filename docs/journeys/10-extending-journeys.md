# Extending Journeys

> **This document** provides a step-by-step guide for adding new step types to the Journeys System.

---

## Table of Contents

- [Overview](#overview)
- [Step 1: Define the Step Type](#step-1-define-the-step-type)
- [Step 2: Create the Executor Class](#step-2-create-the-executor-class)
- [Step 3: Register in the Registry](#step-3-register-in-the-registry)
- [Step 4: Add to Module Providers](#step-4-add-to-module-providers)
- [Step 5: Define Configuration Schema](#step-5-define-configuration-schema)
- [Step 6: Handle Async Operations](#step-6-handle-async-operations)
- [Step 7: Testing Your Executor](#step-7-testing-your-executor)
- [Complete Example: AI Phone Screen](#complete-example-ai-phone-screen)

---

## Overview

Adding a new step type requires:

1. Add enum value to `JourneyStepType` in Prisma schema
2. Create an executor class extending `BaseStepExecutor`
3. Register the executor in `StepExecutorRegistry`
4. Add the executor to module providers
5. Define configuration and output types
6. Write tests

**Estimated time:** 1-2 hours for a simple executor, half a day for complex async operations.

---

## Step 1: Define the Step Type

### Update Prisma Schema

**File:** `prisma/schema.prisma`

```prisma
enum JourneyStepType {
  ANALYZE_CV
  AI_SCREEN_CALL        // Add new type
  AI_SCREEN_VIDEO
  HIRING_MANAGER_SCREEN
  END
}
```

### Run Migration

```bash
pnpm prisma migrate dev --name add_ai_screen_call_step_type
```

---

## Step 2: Create the Executor Class

Create a new file in `src/journeys/execution/executors/`:

**File:** `src/journeys/execution/executors/ai-screen-call.executor.ts`

```typescript
import { Injectable, Logger } from "@nestjs/common"

import {
  ConfigValidationResult,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"
import { BaseStepExecutor } from "./base-step-executor"

/**
 * Configuration for AI_SCREEN_CALL step
 */
export interface AIScreenCallStepConfig {
  /** Call duration in minutes */
  duration?: number
  /** Questions to ask the candidate */
  questions?: string[]
  /** Language for the call */
  language?: string
  /** Phone number field from application */
  phoneNumberField?: string
}

/**
 * Output from AI_SCREEN_CALL step
 */
export interface AIScreenCallStepOutput {
  /** Was the call completed successfully? */
  callCompleted: boolean
  /** Call duration in seconds */
  durationSeconds: number
  /** Transcript of the conversation */
  transcript?: string
  /** AI-generated summary */
  summary: string
  /** Scores per question */
  questionScores?: Record<string, number>
  /** Overall score (0-100) */
  overallScore: number
  /** Recording URL */
  recordingUrl?: string
  /** Timestamp of call */
  calledAt: string
}

/**
 * AI Phone Screen Step Executor
 * Conducts an automated phone screening with the candidate
 */
@Injectable()
export class AIScreenCallExecutor extends BaseStepExecutor {
  protected readonly logger = new Logger(AIScreenCallExecutor.name)
  protected readonly stepTypeName = "AI_SCREEN_CALL"

  /**
   * Execute the phone screening
   */
  protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
    const config = context.step.config as AIScreenCallStepConfig

    // 1. Get candidate phone number
    const phoneNumber = this.getPhoneNumber(context, config)
    if (!phoneNumber) {
      return this.failure(
        StepErrorCode.VALIDATION_ERROR,
        "Candidate phone number not found",
        false,
        { phoneNumberField: config.phoneNumberField }
      )
    }

    // 2. Check for cancellation before starting call
    if (context.abortSignal?.aborted) {
      return this.failure(StepErrorCode.CANCELLED, "Step cancelled", false)
    }

    this.logger.log("Starting AI phone screen", {
      executionId: context.executionId,
      applicationId: context.application.id,
      duration: config.duration,
    })

    try {
      // 3. Initiate the call (this would call your AI service)
      const callResult = await this.initiateCall(phoneNumber, config, context)

      // 4. Return success with call results
      const output: AIScreenCallStepOutput = {
        callCompleted: callResult.completed,
        durationSeconds: callResult.durationSeconds,
        transcript: callResult.transcript,
        summary: callResult.summary,
        questionScores: callResult.questionScores,
        overallScore: callResult.overallScore,
        recordingUrl: callResult.recordingUrl,
        calledAt: new Date().toISOString(),
      }

      this.logger.log("AI phone screen completed", {
        executionId: context.executionId,
        score: output.overallScore,
        completed: output.callCompleted,
      })

      return this.success(output as unknown as Record<string, unknown>)
    } catch (error) {
      this.logger.error("AI phone screen failed", {
        executionId: context.executionId,
        error: error instanceof Error ? error.message : String(error),
      })

      // External service errors are retryable
      return this.failure(
        StepErrorCode.EXTERNAL_SERVICE_ERROR,
        `Phone screen failed: ${error instanceof Error ? error.message : String(error)}`,
        true,
        { phoneNumber: phoneNumber.replace(/.(?=.{4})/g, "*") } // Mask phone
      )
    }
  }

  /**
   * Get the candidate's phone number from context
   */
  private getPhoneNumber(
    context: StepExecutionContext,
    config: AIScreenCallStepConfig
  ): string | null {
    // Check configured field first
    if (config.phoneNumberField) {
      const formResponses = context.application.formResponses as Record<string, unknown>
      return formResponses[config.phoneNumberField] as string | null
    }

    // Default: look for common phone fields
    const formResponses = context.application.formResponses as Record<string, unknown>
    return (formResponses.phone || formResponses.phoneNumber || formResponses.mobile) as
      | string
      | null
  }

  /**
   * Initiate the AI phone call
   * TODO: Replace with actual AI service integration
   */
  private async initiateCall(
    phoneNumber: string,
    config: AIScreenCallStepConfig,
    context: StepExecutionContext
  ): Promise<{
    completed: boolean
    durationSeconds: number
    transcript?: string
    summary: string
    questionScores?: Record<string, number>
    overallScore: number
    recordingUrl?: string
  }> {
    // Check for cancellation periodically
    if (context.abortSignal?.aborted) {
      throw new Error("Call cancelled")
    }

    // TODO: Replace with actual AI calling service (e.g., Bland.ai, Retell.ai)
    // This is a stub implementation for development

    // Simulate call duration
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(resolve, 200) // Quick for testing

      if (context.abortSignal) {
        context.abortSignal.addEventListener("abort", () => {
          clearTimeout(timeout)
          reject(new Error("Call cancelled"))
        })
      }
    })

    // Return mock results
    const questions = config.questions || ["Tell me about yourself"]
    const questionScores: Record<string, number> = {}
    questions.forEach((q, i) => {
      questionScores[`question_${i + 1}`] = Math.floor(60 + Math.random() * 40)
    })

    const scores = Object.values(questionScores)
    const overallScore = Math.floor(scores.reduce((a, b) => a + b, 0) / scores.length)

    return {
      completed: true,
      durationSeconds: (config.duration || 10) * 60,
      transcript: "Mock transcript of the AI phone screen...",
      summary: `Candidate completed phone screen with score ${overallScore}/100`,
      questionScores,
      overallScore,
      recordingUrl: "https://recordings.example.com/mock-recording.mp3",
    }
  }

  /**
   * Validate step configuration
   */
  validateConfig(config: Record<string, unknown>): ConfigValidationResult {
    const errors: string[] = []

    // duration must be positive number
    if (config.duration !== undefined) {
      const duration = config.duration as number
      if (typeof duration !== "number" || duration <= 0 || duration > 60) {
        errors.push("duration must be a number between 1 and 60 minutes")
      }
    }

    // questions must be array of strings
    if (config.questions !== undefined) {
      if (!Array.isArray(config.questions)) {
        errors.push("questions must be an array of strings")
      } else if (!config.questions.every((q: unknown) => typeof q === "string")) {
        errors.push("all questions must be strings")
      } else if (config.questions.length === 0) {
        errors.push("at least one question is required")
      }
    }

    // language must be valid code
    if (config.language !== undefined && typeof config.language !== "string") {
      errors.push("language must be a string")
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    }
  }

  /**
   * Default timeout - phone calls can take a while
   */
  getDefaultTimeout(): number {
    return 900 // 15 minutes
  }

  /**
   * Description for UI/docs
   */
  getDescription(): string {
    return "Conducts an AI-powered phone screening call with the candidate"
  }
}
```

---

## Step 3: Register in the Registry

**File:** `src/journeys/execution/executors/step-executor-registry.ts`

```typescript
import { Injectable, Logger, OnModuleInit } from "@nestjs/common"
import { JourneyStepType } from "@prisma/client"

import { IStepExecutor } from "../interfaces"
import { AIScreenCallExecutor } from "./ai-screen-call.executor" // Add import
import { AnalyzeCVExecutor } from "./analyze-cv.executor"
import { EndStepExecutor } from "./end-step.executor"

@Injectable()
export class StepExecutorRegistry implements OnModuleInit {
  private readonly executors = new Map<JourneyStepType, IStepExecutor>()

  constructor(
    private readonly analyzeCVExecutor: AnalyzeCVExecutor,
    private readonly endStepExecutor: EndStepExecutor,
    private readonly aiScreenCallExecutor: AIScreenCallExecutor // Add dependency
  ) {}

  onModuleInit() {
    this.register(JourneyStepType.ANALYZE_CV, this.analyzeCVExecutor)
    this.register(JourneyStepType.END, this.endStepExecutor)
    this.register(JourneyStepType.AI_SCREEN_CALL, this.aiScreenCallExecutor) // Register
  }

  // ... rest of class
}
```

---

## Step 4: Add to Module Providers

**File:** `src/journeys/execution/execution.module.ts`

```typescript
import { AIScreenCallExecutor } from "./executors/ai-screen-call.executor"

@Module({
  providers: [
    // ... existing providers
    AIScreenCallExecutor, // Add new executor
  ],
  // ...
})
export class ExecutionModule {}
```

---

## Step 5: Define Configuration Schema

For frontend validation and documentation, export TypeScript types:

**File:** `src/journeys/execution/executors/index.ts`

```typescript
export * from "./analyze-cv.executor"
export * from "./ai-screen-call.executor"
export * from "./end-step.executor"
export * from "./base-step-executor"
export * from "./step-executor-registry"
```

Document the configuration in API docs or generate JSON Schema.

---

## Step 6: Handle Async Operations

For steps that involve callbacks (e.g., waiting for a phone call to complete):

### Return Async Result

```typescript
protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
  // Start the async operation
  const callbackId = await this.startAsyncOperation(context)

  // Return async result - execution will pause
  return this.async_(callbackId, {
    operationStarted: true,
    callbackId,
  })
}
```

### Create Callback Endpoint

```typescript
@Controller("callbacks")
export class CallbackController {
  @Post("phone-screen/:callbackId")
  async handlePhoneScreenCallback(
    @Param("callbackId") callbackId: string,
    @Body() result: PhoneScreenResult
  ) {
    // Find execution by callbackId
    // Update step execution with result
    // Resume journey processing
  }
}
```

### Resume Execution

```typescript
async handleCallback(callbackId: string, result: Record<string, unknown>) {
  const stepExecution = await this.findByCallbackId(callbackId)

  // Update step execution
  await this.stepExecutionsRepository.update(stepExecution.id, {
    status: 'COMPLETED',
    output: result,
  })

  // Resume journey
  await this.journeyExecutionService.processNextStepPublic(stepExecution.executionId)
}
```

---

## Step 7: Testing Your Executor

### Unit Test

**File:** `src/journeys/execution/executors/ai-screen-call.executor.spec.ts`

```typescript
import { Test, TestingModule } from "@nestjs/testing"

import { StepErrorCode, StepExecutionContext } from "../interfaces"
import { AIScreenCallExecutor } from "./ai-screen-call.executor"

describe("AIScreenCallExecutor", () => {
  let executor: AIScreenCallExecutor

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AIScreenCallExecutor],
    }).compile()

    executor = module.get<AIScreenCallExecutor>(AIScreenCallExecutor)
  })

  describe("execute", () => {
    it("should fail when phone number is missing", async () => {
      const context: StepExecutionContext = {
        stepExecutionId: "se-1",
        executionId: "ex-1",
        step: {
          id: "s-1",
          type: "AI_SCREEN_CALL",
          name: "Phone Screen",
          config: {},
          timeoutSeconds: 900,
          maxRetries: 2,
          retryDelayMs: 1000,
        },
        input: {},
        journeyContext: {},
        application: {
          id: "app-1",
          applicantId: "user-1",
          jobPostingId: "job-1",
          organizationId: "org-1",
          status: "PENDING",
          formResponses: {}, // No phone number
        },
        retryAttempt: 0,
      }

      const result = await executor.execute(context)

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe(StepErrorCode.VALIDATION_ERROR)
    })

    it("should complete successfully with phone number", async () => {
      const context: StepExecutionContext = {
        // ... same as above but with:
        application: {
          // ...
          formResponses: { phone: "+1234567890" },
        },
      }

      const result = await executor.execute(context)

      expect(result.success).toBe(true)
      expect(result.output).toHaveProperty("overallScore")
      expect(result.output).toHaveProperty("summary")
    })
  })

  describe("validateConfig", () => {
    it("should reject invalid duration", () => {
      const result = executor.validateConfig({ duration: -5 })
      expect(result.valid).toBe(false)
      expect(result.errors).toContain("duration must be a number between 1 and 60 minutes")
    })

    it("should accept valid config", () => {
      const result = executor.validateConfig({
        duration: 15,
        questions: ["Tell me about yourself"],
        language: "en",
      })
      expect(result.valid).toBe(true)
    })
  })
})
```

### Integration Test

Test the full flow with a real journey:

```typescript
describe("AI Screen Call Integration", () => {
  it("should execute phone screen step in journey", async () => {
    // Create journey with phone screen step
    const journey = await journeysService.create(orgId, userId, {
      name: "Phone Screen Test",
      triggerType: "MANUAL",
      steps: [
        { name: "Phone Screen", type: "AI_SCREEN_CALL", config: { duration: 10 } },
        { name: "End", type: "END", config: {} },
      ],
    })

    // Start execution
    const execution = await executionService.startExecution({
      journeyId: journey.id,
      applicationId: testApplication.id,
      organizationId: orgId,
    })

    // Wait for completion
    await waitForExecution(execution.id, "COMPLETED")

    // Verify step output
    const steps = await stepExecutionsRepo.findByExecutionId(execution.id)
    const phoneStep = steps.find((s) => s.step.type === "AI_SCREEN_CALL")
    expect(phoneStep.output).toHaveProperty("overallScore")
  })
})
```

---

## Complete Example: AI Phone Screen

Here's a checklist for adding the AI Phone Screen step type:

- [ ] Add `AI_SCREEN_CALL` to `JourneyStepType` enum in Prisma
- [ ] Run `pnpm prisma migrate dev`
- [ ] Create `ai-screen-call.executor.ts`
- [ ] Define `AIScreenCallStepConfig` interface
- [ ] Define `AIScreenCallStepOutput` interface
- [ ] Implement `executeInternal()` method
- [ ] Implement `validateConfig()` method
- [ ] Set appropriate `getDefaultTimeout()` (15+ minutes for calls)
- [ ] Add to `StepExecutorRegistry` constructor
- [ ] Register in `onModuleInit()`
- [ ] Add to `ExecutionModule` providers
- [ ] Export from `executors/index.ts`
- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Document configuration options

---

## Related Documents

- [05 - Step Executors](./05-step-executors.md) - Executor pattern details
- [07 - Retry & Error Handling](./07-retry-error-handling.md) - Error handling
- [08 - Events & Context](./08-events-context.md) - Context usage

---

_Last updated: December 2024_
