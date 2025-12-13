# Journey Execution Engine - Known Issues and Resolutions

## Overview

This document outlines the known issues identified in the journey execution engine implementation, their severity, and detailed resolution steps. The issues are categorized by priority (P0 = Critical, P1 = Major, P2 = Medium).

**Current Status:** NOT PRODUCTION READY

---

## Critical Issues (P0) - Must Fix Before Production

### 1. Stack Overflow Risk - Recursive Step Processing

**Location:** `apps/api/src/journeys/execution/services/journey-execution.service.ts:343, 376`

**Problem:**
The `processNextStep()` method calls itself recursively for each step in a journey. A journey with 100+ steps will exhaust the Node.js call stack and crash the application.

```typescript
// Current problematic code
private async processNextStep(
  executionId: string,
  steps: JourneyStepDto[],
  currentStepId: string | null,
  context: ExecutionContext
): Promise<void> {
  // ... step processing ...

  // PROBLEM: Recursive call - stack grows with each step
  await this.processNextStep(executionId, steps, nextStep.id, updatedContext)
}
```

**Impact:**

- Application crash for long journeys
- Memory exhaustion
- Unpredictable failures

**Resolution:**
Convert from recursion to iteration using a while loop:

```typescript
private async processAllSteps(
  executionId: string,
  steps: JourneyStepDto[],
  initialContext: ExecutionContext
): Promise<void> {
  let currentStepId: string | null = null
  let context = initialContext

  while (true) {
    // Find next step
    const nextStep = this.findNextStep(steps, currentStepId, context)

    if (!nextStep) {
      // No more steps - journey complete
      await this.completeExecution(executionId)
      break
    }

    // Check for END step
    if (nextStep.type === JourneyStepType.END) {
      await this.handleEndStep(executionId, nextStep, context)
      break
    }

    // Execute step
    const result = await this.executeStep(executionId, nextStep, context)

    if (!result.success) {
      // Handle failure based on branching rules
      if (result.error?.details?.willRetry) {
        break // Will be resumed after retry
      }
      // Check for failure branch
      const failureBranch = this.findFailureBranch(nextStep, steps)
      if (failureBranch) {
        currentStepId = failureBranch.id
        continue
      }
      await this.failExecution(executionId, result.error?.message)
      break
    }

    // Update context and continue to next step
    context = this.contextService.mergeStepOutput(context, nextStep.id, result.output)
    await this.executionsRepository.updateContext(executionId, context)
    currentStepId = nextStep.id
  }
}
```

**Effort:** 2 hours

---

### 2. Data Loss on Server Crash

**Location:** `apps/api/src/journeys/execution/services/journey-execution.service.ts:138-143`

**Problem:**
Execution is started with fire-and-forget async pattern. If the server crashes:

- In-progress executions are orphaned
- Step outputs are lost (context updated AFTER execution)
- Scheduled retries are lost
- No recovery mechanism exists

```typescript
// Current problematic code
this.processNextStep(execution.id, journey.steps, null, initialContext).catch((error) => {
  this.logger.error("Error processing journey steps", {...})
})
// Fire-and-forget - function returns immediately
```

**Impact:**

- Lost candidate data
- Stuck executions that never complete
- No way to resume after restart

**Resolution:**

1. **Add checkpointing before step execution:**

```typescript
// Save state BEFORE executing step
await this.executionsRepository.updateContext(executionId, {
  ...context,
  currentStepId: nextStep.id,
  lastCheckpoint: new Date().toISOString(),
})

// Then execute
const result = await this.executeStep(...)

// Update with results after
await this.executionsRepository.updateContext(executionId, {
  ...context,
  steps: { ...context.steps, [nextStep.id]: result.output }
})
```

2. **Add startup recovery for orphaned executions:**

```typescript
// In module initialization (onModuleInit)
async onModuleInit() {
  const orphanedExecutions = await this.executionsRepository.findByStatus([
    JourneyExecutionStatus.RUNNING,
    JourneyExecutionStatus.PENDING,
  ])

  for (const execution of orphanedExecutions) {
    this.logger.warn(`Recovering orphaned execution: ${execution.id}`)
    // Resume from last checkpoint
    await this.resumeFromCheckpoint(execution)
  }
}
```

3. **Replace setTimeout with persistent job queue (see Issue #7)**

**Effort:** 4-6 hours

---

### 3. TOCTOU Race Condition - Duplicate Executions

**Location:** `apps/api/src/journeys/execution/listeners/journey-trigger.listener.ts:74-83`

**Problem:**
The duplicate check and creation are not atomic. Two concurrent requests can both pass the check and create duplicate executions.

```typescript
// Current problematic code
const hasActive = await this.executionsRepository.hasActiveExecution(
  journey.id,
  event.applicationId
)

if (hasActive) {
  throw new ConflictException(...)
}

// RACE WINDOW: Another process can insert here!

const execution = await this.executionsRepository.create(createData)
```

**Impact:**

- Same candidate processed multiple times
- Data corruption
- Wasted resources

**Resolution:**

**Option A: Database Unique Constraint (Recommended)**

Add a unique partial index to the database:

```sql
-- In Prisma migration
CREATE UNIQUE INDEX "unique_active_execution"
ON "JourneyExecution" ("journeyId", "applicationId")
WHERE "status" IN ('PENDING', 'RUNNING', 'PAUSED')
AND "deletedAt" IS NULL;
```

Then handle the constraint violation:

```typescript
try {
  const execution = await this.executionsRepository.create(createData)
  return execution
} catch (error) {
  if (error.code === "P2002") {
    // Prisma unique constraint violation
    throw new ConflictException("Execution already exists for this application")
  }
  throw error
}
```

**Option B: Transaction with SELECT FOR UPDATE**

```typescript
await this.prisma.$transaction(async (tx) => {
  const existing = await tx.journeyExecution.findFirst({
    where: {
      journeyId: journey.id,
      applicationId: event.applicationId,
      status: { in: ['PENDING', 'RUNNING', 'PAUSED'] },
      deletedAt: null,
    },
    select: { id: true },
    // FOR UPDATE lock
  })

  if (existing) {
    throw new ConflictException(...)
  }

  return tx.journeyExecution.create({ data: createData })
})
```

**Effort:** 1-2 hours

---

### 4. Timeout Doesn't Cancel Execution

**Location:** `apps/api/src/journeys/execution/services/step-execution.service.ts:122-143`

**Problem:**
When a step times out, the Promise is rejected but the executor continues running. External API calls keep executing, consuming resources.

```typescript
// Current problematic code
private async executeWithTimeout<T>(
  fn: () => Promise<T>,
  timeoutSeconds: number,
  stepName: string
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new TimeoutError(...))  // Executor is NOT stopped!
    }, timeoutMs)

    fn()
      .then((result) => {
        clearTimeout(timeoutId)
        resolve(result)
      })
      .catch((error) => {
        clearTimeout(timeoutId)
        reject(error)
      })
  })
}
```

**Impact:**

- Resource leaks
- External API calls continue after timeout
- Potential for duplicate processing

**Resolution:**
Use AbortController to signal cancellation:

```typescript
private async executeWithTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutSeconds: number,
  stepName: string
): Promise<T> {
  const controller = new AbortController()
  const timeoutMs = timeoutSeconds * 1000

  const timeoutId = setTimeout(() => {
    controller.abort()
  }, timeoutMs)

  try {
    const result = await fn(controller.signal)
    clearTimeout(timeoutId)
    return result
  } catch (error) {
    clearTimeout(timeoutId)
    if (controller.signal.aborted) {
      throw new TimeoutError(`Step "${stepName}" timed out after ${timeoutSeconds} seconds`)
    }
    throw error
  }
}

// Update executor interface
interface StepExecutor {
  execute(context: StepExecutionContext, signal?: AbortSignal): Promise<StepExecutionResult>
}

// In executor implementation
async execute(context: StepExecutionContext, signal?: AbortSignal): Promise<StepExecutionResult> {
  // Check signal before long operations
  if (signal?.aborted) {
    return { success: false, error: { code: 'CANCELLED', message: 'Step was cancelled' } }
  }

  // Pass signal to fetch calls
  const response = await fetch(url, { signal })

  // ...
}
```

**Effort:** 4 hours

---

### 5. Placeholder Application Data

**Location:** `apps/api/src/journeys/execution/services/journey-execution.service.ts:98-107`

**Problem:**
Application data is hardcoded with placeholder values. The CV analysis step will always fail because `resumeUrl` is undefined.

```typescript
// Current problematic code
const applicationData = {
  applicantId: "applicant-placeholder", // HARDCODED!
  resumeUrl: undefined, // CV analysis will FAIL
  formResponses: {}, // Empty!
}
// TODO: Get actual application data from ApplicationsService
```

**Impact:**

- CV analysis always fails
- No real candidate data processed
- Feature is non-functional

**Resolution:**
Fetch actual application data from ApplicationsService:

```typescript
// In ExecutionModule, add ApplicationsModule import
imports: [
  PrismaModule,
  forwardRef(() => OrganizationsModule),
  forwardRef(() => ApplicationsModule),  // Add this
  EventEmitterModule.forRoot({...}),
]

// In JourneyExecutionService constructor
constructor(
  // ... existing dependencies
  private readonly applicationsService: ApplicationsService,
) {}

// In startExecution method
async startExecution(params: StartExecutionParams): Promise<JourneyExecutionDto> {
  // ... existing validation ...

  // Fetch actual application data
  const application = await this.applicationsService.findById(params.applicationId)

  if (!application) {
    throw new NotFoundException(`Application ${params.applicationId} not found`)
  }

  const applicationData: ApplicationData = {
    applicantId: application.applicantId,
    resumeUrl: application.resumeUrl,
    formResponses: application.formResponses || {},
    email: application.email,
    name: application.name,
    // ... other relevant fields
  }

  const initialContext: ExecutionContext = {
    journeyId: journey.id,
    executionId: "", // Will be set after creation
    applicationId: params.applicationId,
    organizationId: params.organizationId,
    variables: journey.variables || {},
    applicationData,
    steps: {},
  }

  // ... continue with execution creation ...
}
```

**Effort:** 4 hours

---

### 6. EventEmitter Architecture Unsuitable for Production

**Status:** ✅ DEFERRED TO POST-MVP (documented with mitigations in place)

**Decision:** Keep EventEmitter for MVP with documented limitations. Orphan recovery mechanism
added to mitigate data loss on restart. Migration to Bull/Redis planned for production scaling phase.

**Location:** System-wide architectural concern

**Problem:**
Using NestJS EventEmitter as the sole event mechanism has fundamental limitations:

| Issue                 | Impact                           |
| --------------------- | -------------------------------- |
| No horizontal scaling | Can't run multiple API instances |
| No durability         | Events lost on crash             |
| No dead-letter queue  | Failed events silently dropped   |
| In-memory only        | No persistence                   |
| No replay capability  | Can't recover from failures      |

**Impact:**

- Cannot scale beyond single instance
- Events lost on any restart
- No visibility into failed events
- No retry for event processing failures

**Resolution:**

**Short-term (MVP):** Document limitations and accept for single-instance deployment.

**Medium-term:** Add Bull queue for critical operations:

```typescript
// Install Bull
// pnpm add @nestjs/bull bull

// In execution.module.ts
import { BullModule } from '@nestjs/bull'

@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    BullModule.registerQueue(
      { name: 'journey-execution' },
      { name: 'step-retry' },
    ),
    // ... other imports
  ],
})

// Create processor for step retries
@Processor('step-retry')
export class StepRetryProcessor {
  constructor(
    private readonly journeyExecutionService: JourneyExecutionService,
  ) {}

  @Process()
  async handleRetry(job: Job<StepRetryData>) {
    const { executionId, stepId, retryAttempt } = job.data
    await this.journeyExecutionService.retryStep(executionId, stepId, retryAttempt)
  }
}

// Replace setTimeout with queue
// Instead of:
setTimeout(() => this.retryStep(...), delayMs)

// Use:
await this.stepRetryQueue.add(
  { executionId, stepId, retryAttempt },
  { delay: delayMs, attempts: 1 }
)
```

**Long-term:** Full migration to persistent event sourcing with Bull/Redis or dedicated message queue.

**Effort:** 1-2 days (Bull integration)

---

## Major Issues (P1) - Fix Before Heavy Usage

### 7. Retry Scheduling via setTimeout

**Location:** `apps/api/src/journeys/execution/listeners/step-progression.listener.ts:215-236`

**Problem:**
Retries are scheduled using `setTimeout`, which is lost on server restart.

```typescript
// Current problematic code
setTimeout(async () => {
  await this.journeyExecutionService.retryStep(...)
}, event.delayMs)  // Could be 5+ minutes!
```

**Impact:**

- Server restart = all scheduled retries lost
- Memory leak with many pending timers
- No visibility into scheduled retries
- Cannot cancel or reschedule

**Resolution:**
See Issue #6 for Bull queue integration. Replace setTimeout with:

```typescript
await this.stepRetryQueue.add(
  {
    executionId: event.executionId,
    stepId: event.stepId,
    retryAttempt: event.retryAttempt,
  },
  {
    delay: event.delayMs,
    removeOnComplete: true,
    removeOnFail: false, // Keep for debugging
  }
)
```

**Effort:** 4 hours (after Bull setup)

---

### 8. Pause/Resume Race Conditions

**Location:** `apps/api/src/journeys/execution/services/journey-execution.service.ts:492-557`

**Problem:**

- Unclear semantics: What happens to running steps when paused?
- Race condition between status check and update
- No timeout for paused executions

**Resolution:**

1. **Define clear semantics:**

```typescript
/**
 * Pause behavior:
 * - RUNNING steps: Complete current step, then pause before next
 * - PENDING steps: Mark as paused immediately
 * - WAITING steps: Stay waiting, pause after callback
 * - Scheduled retries: Cancel and reschedule on resume
 */
```

2. **Use atomic status update:**

```typescript
async pauseExecution(executionId: string, userId: string): Promise<JourneyExecutionDto> {
  // Atomic update with condition
  const result = await this.prisma.journeyExecution.updateMany({
    where: {
      id: executionId,
      status: { in: [JourneyExecutionStatus.RUNNING, JourneyExecutionStatus.PENDING] },
    },
    data: {
      status: JourneyExecutionStatus.PAUSED,
      pausedAt: new Date(),
      pausedById: userId,
    },
  })

  if (result.count === 0) {
    throw new ConflictException('Execution cannot be paused in current state')
  }

  // Cancel any scheduled retries
  await this.stepRetryQueue.removeJobs(executionId)

  return this.executionsRepository.findById(executionId)
}
```

3. **Add pause timeout:**

```typescript
// Configuration
const MAX_PAUSE_DURATION_HOURS = 24

// In scheduler/cron job
async checkPausedExecutions() {
  const staleExecutions = await this.executionsRepository.findStalePaused(
    MAX_PAUSE_DURATION_HOURS
  )

  for (const execution of staleExecutions) {
    await this.cancelExecution(execution.id, 'Paused for too long')
  }
}
```

**Effort:** 4 hours

---

### 9. Context Update Not Atomic

**Location:** `apps/api/src/journeys/execution/services/journey-execution.service.ts:366-373`

**Problem:**
If two steps complete simultaneously (parallel branches), context updates can overwrite each other.

```typescript
// Thread A                          // Thread B
const context = await getContext()   const context = await getContext()
// context = { steps: {} }           // context = { steps: {} }

context.steps.A = resultA            context.steps.B = resultB
await saveContext(context)           await saveContext(context)
// saves { steps: { A: ... } }       // saves { steps: { B: ... } }
                                     // A's output is LOST!
```

**Resolution:**
Use optimistic locking or atomic updates:

**Option A: Optimistic Locking**

```typescript
async updateContext(
  executionId: string,
  stepId: string,
  output: Record<string, unknown>
): Promise<void> {
  const MAX_RETRIES = 3

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const execution = await this.prisma.journeyExecution.findUnique({
      where: { id: executionId },
      select: { context: true, version: true },
    })

    const newContext = {
      ...execution.context,
      steps: {
        ...execution.context.steps,
        [stepId]: output,
      },
    }

    try {
      await this.prisma.journeyExecution.update({
        where: { id: executionId, version: execution.version },
        data: { context: newContext, version: { increment: 1 } },
      })
      return
    } catch (error) {
      if (attempt === MAX_RETRIES - 1) throw error
      // Retry on version conflict
    }
  }
}
```

**Option B: JSON Path Update (PostgreSQL)**

```typescript
await this.prisma.$executeRaw`
  UPDATE "JourneyExecution"
  SET context = jsonb_set(context, '{steps,${stepId}}', ${output}::jsonb)
  WHERE id = ${executionId}
`
```

**Effort:** 4 hours

---

### 10. orderIndex String Comparison Bug

**Location:** `apps/api/src/journeys/execution/services/branching-resolver.service.ts:185`

**Problem:**
Using `localeCompare` for fractional indices sorts incorrectly for certain values.

```typescript
// Current problematic code
const sortedSteps = steps.sort((a, b) => a.orderIndex.localeCompare(b.orderIndex))
// "a" < "b" but "aa" > "b" in lexicographic order
```

**Impact:**

- Steps may execute in wrong order
- Branching logic may select wrong paths

**Resolution:**
Use proper fractional index comparison:

```typescript
function compareFractionalIndex(a: string, b: string): number {
  // Handle numeric strings
  const numA = parseFloat(a)
  const numB = parseFloat(b)

  if (!isNaN(numA) && !isNaN(numB)) {
    return numA - numB
  }

  // For fractional-indexing library values, use lexicographic
  // but ensure consistent length comparison
  const maxLen = Math.max(a.length, b.length)
  const paddedA = a.padEnd(maxLen, " ")
  const paddedB = b.padEnd(maxLen, " ")

  return paddedA.localeCompare(paddedB)
}

const sortedSteps = steps.sort((a, b) => compareFractionalIndex(a.orderIndex, b.orderIndex))
```

Or better, use the same library used to generate indices:

```typescript
import { compare } from "fractional-indexing"

const sortedSteps = steps.sort((a, b) => {
  if (a.orderIndex < b.orderIndex) return -1
  if (a.orderIndex > b.orderIndex) return 1
  return 0
})
```

**Effort:** 30 minutes

---

### 11. Infinite Retry Loop Possible

**Location:** `apps/api/src/journeys/execution/services/step-execution.service.ts:272-282`

**Problem:**
No validation that `retryAttempt < maxRetries` before scheduling retry. Edge cases could cause infinite loops.

**Resolution:**
Add explicit bounds checking:

```typescript
private checkRetry(error: StepError, context: StepExecutionContext): RetryDecision {
  // Explicit bounds check
  if (context.retryAttempt >= context.step.maxRetries) {
    return { shouldRetry: false, delayMs: 0 }
  }

  return this.retryStrategy.shouldRetry(
    error,
    context.retryAttempt,
    context.step.maxRetries,
    context.step.retryDelayMs
  )
}

// Also in RetryStrategyService
shouldRetry(
  error: StepError,
  currentAttempt: number,
  maxRetries: number,
  baseDelayMs: number
): RetryDecision {
  // Safety check
  if (currentAttempt >= maxRetries || maxRetries <= 0) {
    return { shouldRetry: false, delayMs: 0 }
  }

  if (!error.retryable) {
    return { shouldRetry: false, delayMs: 0 }
  }

  // Cap delay to prevent memory issues
  const MAX_DELAY_MS = 30 * 60 * 1000 // 30 minutes
  const delayMs = Math.min(
    this.calculateDelay(currentAttempt, baseDelayMs),
    MAX_DELAY_MS
  )

  return { shouldRetry: true, delayMs }
}
```

**Effort:** 30 minutes

---

### 12. Async Step Callback Incomplete

**Location:** `apps/api/src/journeys/execution/services/journey-execution.service.ts:349-357`

**Problem:**
Async steps are partially implemented but missing:

- No callback API endpoint
- No timeout for waiting
- No callback state persistence
- External system doesn't know the `callbackId`

**Resolution:**

1. **Create callback endpoint:**

```typescript
// In journey-executions.controller.ts
@Post('callback/:callbackId')
@ApiOperation({ summary: 'Handle async step callback' })
async handleCallback(
  @Param('callbackId') callbackId: string,
  @Body() callbackData: StepCallbackDto,
): Promise<void> {
  await this.journeyExecutionService.handleAsyncCallback(callbackId, callbackData)
}
```

2. **Implement callback handler:**

```typescript
async handleAsyncCallback(
  callbackId: string,
  data: StepCallbackDto
): Promise<void> {
  // Find step execution by callback ID
  const stepExecution = await this.stepExecutionsRepository.findByCallbackId(callbackId)

  if (!stepExecution) {
    throw new NotFoundException('Callback not found or expired')
  }

  if (stepExecution.status !== 'WAITING') {
    throw new ConflictException('Step is not waiting for callback')
  }

  // Process callback result
  if (data.success) {
    await this.stepExecutionsRepository.markCompleted(stepExecution.id, data.output)
  } else {
    await this.stepExecutionsRepository.markFailed(stepExecution.id, data.error)
  }

  // Resume journey execution
  await this.processNextStep(stepExecution.executionId, ...)
}
```

3. **Add callback timeout:**

```typescript
// Schedule timeout check when step enters WAITING
await this.callbackTimeoutQueue.add(
  { stepExecutionId, callbackId },
  { delay: step.callbackTimeoutSeconds * 1000 }
)

// In timeout handler
async handleCallbackTimeout(stepExecutionId: string) {
  const stepExecution = await this.stepExecutionsRepository.findById(stepExecutionId)

  if (stepExecution.status === 'WAITING') {
    await this.stepExecutionsRepository.markTimedOut(stepExecutionId)
    // Trigger failure path or retry
  }
}
```

**Effort:** 2 days

---

## Medium Issues (P2) - Fix for V1.1

### 13. No Real-Time Progress Visibility

**Problem:** Frontend can only poll GET endpoints for status updates.

**Resolution:** Add WebSocket support:

```typescript
// Install dependencies
// pnpm add @nestjs/websockets @nestjs/platform-socket.io

@WebSocketGateway({ namespace: "journey-executions" })
export class JourneyExecutionGateway {
  @WebSocketServer()
  server: Server

  broadcastStepUpdate(executionId: string, update: StepUpdateDto) {
    this.server.to(`execution:${executionId}`).emit("step-update", update)
  }
}

// In step-execution.service.ts
this.gateway.broadcastStepUpdate(executionId, {
  stepId,
  status: "COMPLETED",
  output,
  durationMs,
})
```

**Effort:** 2 days

---

### 14. Type Safety Gaps

**Problem:** Step configs are `Record<string, unknown>` with unsafe casts.

**Resolution:** Use discriminated unions:

```typescript
interface BaseStepConfig {
  timeoutSeconds?: number
  maxRetries?: number
}

interface AnalyzeCVStepConfig extends BaseStepConfig {
  type: "ANALYZE_CV"
  analysisDepth: "basic" | "detailed"
  requiredFields: string[]
}

interface EndStepConfig extends BaseStepConfig {
  type: "END"
  successMessage?: string
}

type StepConfig = AnalyzeCVStepConfig | EndStepConfig

// Type-safe config access
function getStepConfig(step: JourneyStep): StepConfig {
  const config = step.config as StepConfig

  // Runtime validation
  if (!isValidStepConfig(config)) {
    throw new Error(`Invalid config for step ${step.id}`)
  }

  return config
}
```

**Effort:** 4 hours

---

### 15. CV Analysis is Mock Implementation

**Problem:** Returns random scores instead of real analysis.

**Resolution:** Integrate with actual AI service (OpenAI, Anthropic, etc.):

```typescript
// In AnalyzeCVExecutor
async execute(context: StepExecutionContext): Promise<StepExecutionResult> {
  const resumeUrl = context.applicationData.resumeUrl

  // Download CV
  const cvContent = await this.storageService.downloadFile(resumeUrl)

  // Send to AI service
  const analysis = await this.aiService.analyzeCv({
    content: cvContent,
    jobDescription: context.variables.jobDescription,
    requiredSkills: context.variables.requiredSkills,
  })

  return {
    success: true,
    output: {
      overallScore: analysis.score,
      skillsMatch: analysis.skillsMatch,
      experienceMatch: analysis.experienceMatch,
      recommendations: analysis.recommendations,
    },
  }
}
```

**Effort:** 1-2 days (depending on AI service)

---

## Quick Reference - Fix Priority

| #   | Issue                         | Effort | Priority |
| --- | ----------------------------- | ------ | -------- |
| 1   | Stack overflow (recursion)    | 2h     | P0       |
| 2   | Data loss on crash            | 4-6h   | P0       |
| 3   | Duplicate executions (TOCTOU) | 1-2h   | P0       |
| 4   | Timeout doesn't cancel        | 4h     | P0       |
| 5   | Placeholder application data  | 4h     | P0       |
| 6   | EventEmitter limitations      | 1-2d   | P0       |
| 7   | setTimeout retries            | 4h     | P1       |
| 8   | Pause/resume race conditions  | 4h     | P1       |
| 9   | Context update not atomic     | 4h     | P1       |
| 10  | orderIndex sorting bug        | 30m    | P1       |
| 11  | Infinite retry loop           | 30m    | P1       |
| 12  | Async callback incomplete     | 2d     | P1       |
| 13  | No real-time updates          | 2d     | P2       |
| 14  | Type safety gaps              | 4h     | P2       |
| 15  | Mock CV analysis              | 1-2d   | P2       |

---

## Next Steps

1. **Immediate:** Fix P0 issues before any production deployment
2. **Short-term:** Address P1 issues before scaling
3. **Medium-term:** Implement P2 improvements for V1.1

For questions or clarifications, contact the engineering team.
