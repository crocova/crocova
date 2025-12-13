# Retry & Error Handling

> **This document** explains error codes, retry strategies, and how the Journeys System handles failures gracefully.

---

## Table of Contents

- [Error Code System](#error-code-system)
- [Retryable vs Non-Retryable](#retryable-vs-non-retryable)
- [Exponential Backoff](#exponential-backoff)
- [Step-Level Retry Configuration](#step-level-retry-configuration)
- [Timeout Handling](#timeout-handling)
- [Error Recommendations](#error-recommendations)

---

## Error Code System

All step errors are categorized using the `StepErrorCode` enum:

**File:** `src/journeys/execution/interfaces/step-executor.interface.ts`

```typescript
enum StepErrorCode {
  // Retryable errors
  TIMEOUT = "TIMEOUT",
  EXTERNAL_SERVICE_ERROR = "EXTERNAL_SERVICE_ERROR",
  RATE_LIMITED = "RATE_LIMITED",
  NETWORK_ERROR = "NETWORK_ERROR",

  // Non-retryable errors
  VALIDATION_ERROR = "VALIDATION_ERROR",
  CONFIGURATION_ERROR = "CONFIGURATION_ERROR",
  PERMISSION_DENIED = "PERMISSION_DENIED",
  RESOURCE_NOT_FOUND = "RESOURCE_NOT_FOUND",
  BUSINESS_RULE_VIOLATION = "BUSINESS_RULE_VIOLATION",
  CANCELLED = "CANCELLED",

  // System errors
  INTERNAL_ERROR = "INTERNAL_ERROR",
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
}
```

### Error Code Reference

| Code                      | Retryable | Description                            |
| ------------------------- | --------- | -------------------------------------- |
| `TIMEOUT`                 | Yes       | Step execution exceeded time limit     |
| `EXTERNAL_SERVICE_ERROR`  | Yes       | Third-party API returned error         |
| `RATE_LIMITED`            | Yes       | API rate limit exceeded (429)          |
| `NETWORK_ERROR`           | Yes       | Connection failed (ECONNREFUSED, etc.) |
| `VALIDATION_ERROR`        | No        | Input data failed validation           |
| `CONFIGURATION_ERROR`     | No        | Step misconfigured                     |
| `PERMISSION_DENIED`       | No        | Insufficient permissions               |
| `RESOURCE_NOT_FOUND`      | No        | Required resource doesn't exist        |
| `BUSINESS_RULE_VIOLATION` | No        | Business logic prevents execution      |
| `CANCELLED`               | No        | Step was cancelled by user/system      |
| `INTERNAL_ERROR`          | No        | Unexpected internal error              |
| `UNKNOWN_ERROR`           | No        | Unclassified error                     |

---

## Retryable vs Non-Retryable

### Retryable Errors

These errors may resolve on their own:

```typescript
const retryableErrors = [
  StepErrorCode.TIMEOUT, // Server might be temporarily slow
  StepErrorCode.EXTERNAL_SERVICE_ERROR, // External API might recover
  StepErrorCode.RATE_LIMITED, // Wait and try again
  StepErrorCode.NETWORK_ERROR, // Network might reconnect
]
```

**Example:** An AI service is temporarily overloaded. Waiting and retrying will succeed.

### Non-Retryable Errors

These errors require intervention - retrying won't help:

```typescript
const nonRetryableErrors = [
  StepErrorCode.VALIDATION_ERROR, // Bad input won't change
  StepErrorCode.CONFIGURATION_ERROR, // Step needs reconfiguring
  StepErrorCode.PERMISSION_DENIED, // Need different credentials
  StepErrorCode.RESOURCE_NOT_FOUND, // Missing data won't appear
  StepErrorCode.CANCELLED, // Explicit cancellation
]
```

**Example:** A candidate has no resume uploaded. Retrying won't create a resume.

---

## Exponential Backoff

**File:** `src/journeys/execution/services/retry-strategy.service.ts`

The system uses exponential backoff with jitter to prevent thundering herd:

```typescript
// Formula: min(baseDelay * 2^retryCount + jitter, maxDelay)

calculateDelay(retryCount: number, baseDelayMs: number): number {
  // Exponential: baseDelay * 2^retryCount
  const exponentialDelay = baseDelayMs * Math.pow(2, retryCount)

  // Jitter: up to 50% additional random delay
  const jitter = Math.random() * baseDelayMs * 0.5

  // Cap at maximum (5 minutes)
  return Math.min(exponentialDelay + jitter, 300000)
}
```

### Delay Progression

With `baseDelayMs = 1000`:

| Retry | Base Delay                  | With Jitter (avg) |
| ----- | --------------------------- | ----------------- |
| 0     | 1,000ms                     | ~1,250ms          |
| 1     | 2,000ms                     | ~2,500ms          |
| 2     | 4,000ms                     | ~5,000ms          |
| 3     | 8,000ms                     | ~10,000ms         |
| 4     | 16,000ms                    | ~20,000ms         |
| 5+    | Capped at 300,000ms (5 min) |                   |

### Why Jitter?

Without jitter, all failed requests retry at the same time:

```
T=0:  1000 requests fail
T=1s: 1000 requests retry → overload → fail again
T=2s: 1000 requests retry → overload → fail again
```

With jitter, retries are spread out:

```
T=0:    1000 requests fail
T=0.8s:  200 requests retry
T=1.0s:  300 requests retry
T=1.2s:  250 requests retry
...
```

---

## Step-Level Retry Configuration

Each step can configure its own retry behavior:

```typescript
// In JourneyStep entity
{
  id: "analyze-cv",
  type: "ANALYZE_CV",
  maxRetries: 3,       // Maximum retry attempts
  retryDelayMs: 2000,  // Base delay (exponential backoff applies)
  timeoutSeconds: 60,  // Timeout per attempt
}
```

### Retry Decision Process

```typescript
shouldRetry(error, currentRetryCount, maxRetries, baseDelayMs): RetryDecision {
  // 1. Check if error is retryable
  if (!error.retryable) {
    return {
      shouldRetry: false,
      reason: `Error type ${error.code} is not retryable`,
    }
  }

  // 2. Check retry count
  if (currentRetryCount >= maxRetries) {
    return {
      shouldRetry: false,
      reason: `Max retries (${maxRetries}) exceeded`,
    }
  }

  // 3. Calculate delay
  const delayMs = this.calculateDelay(currentRetryCount, baseDelayMs)

  return {
    shouldRetry: true,
    delayMs,
    reason: `Retry ${currentRetryCount + 1}/${maxRetries} after ${delayMs}ms`,
  }
}
```

### Recommended Settings by Error Type

| Error Code               | Recommended Max Retries | Recommended Base Delay |
| ------------------------ | ----------------------- | ---------------------- |
| `RATE_LIMITED`           | 5+                      | 5,000ms                |
| `TIMEOUT`                | 2                       | 2,000ms                |
| `NETWORK_ERROR`          | 3                       | 1,000ms                |
| `EXTERNAL_SERVICE_ERROR` | 3                       | 1,000ms                |

---

## Timeout Handling

### AbortController Pattern

Steps use `AbortController` for cooperative cancellation:

```typescript
// In StepExecutionService
async executeWithTimeout(executor, context): Promise<StepExecutionResult> {
  const timeoutSeconds = context.step.timeoutSeconds || executor.getDefaultTimeout()
  const timeoutMs = timeoutSeconds * 1000

  // Create abort controller
  const abortController = new AbortController()

  // Set timeout
  const timeoutId = setTimeout(() => {
    abortController.abort()
  }, timeoutMs)

  try {
    // Pass signal to context
    context.abortSignal = abortController.signal

    // Execute step
    const result = await executor.execute(context)
    return result
  } catch (error) {
    if (abortController.signal.aborted) {
      return {
        success: false,
        output: {},
        error: {
          code: StepErrorCode.TIMEOUT,
          message: `Step timed out after ${timeoutSeconds}s`,
          retryable: true,
        }
      }
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}
```

### Executor Responsibility

Executors should check the abort signal:

```typescript
protected async executeInternal(context: StepExecutionContext) {
  // Check before starting
  if (context.abortSignal?.aborted) {
    return this.failure(StepErrorCode.CANCELLED, 'Cancelled')
  }

  // Check during long operations
  for (const item of items) {
    if (context.abortSignal?.aborted) {
      return this.failure(StepErrorCode.CANCELLED, 'Cancelled mid-execution')
    }
    await processItem(item)
  }

  // For async operations, listen to abort event
  const result = await new Promise((resolve, reject) => {
    doAsyncWork().then(resolve).catch(reject)

    context.abortSignal?.addEventListener('abort', () => {
      reject(new Error('Cancelled'))
    })
  })
}
```

### Default Timeouts

| Step Type               | Default Timeout       |
| ----------------------- | --------------------- |
| `ANALYZE_CV`            | 60 seconds            |
| `AI_SCREEN_CALL`        | 300 seconds (5 min)   |
| `AI_SCREEN_VIDEO`       | 600 seconds (10 min)  |
| `HIRING_MANAGER_SCREEN` | 86400 seconds (24 hr) |
| `END`                   | 5 seconds             |

---

## Error Recommendations

### For Executor Implementers

1. **Always return a result, never throw:**

```typescript
// GOOD
return this.failure(StepErrorCode.VALIDATION_ERROR, "Missing resume")

// BAD
throw new Error("Missing resume") // Will be caught but loses context
```

2. **Use appropriate error codes:**

```typescript
// GOOD - specific code
return this.failure(StepErrorCode.RESOURCE_NOT_FOUND, "Resume not found")

// BAD - generic code
return this.failure(StepErrorCode.INTERNAL_ERROR, "Resume not found")
```

3. **Include helpful details:**

```typescript
return this.failure(StepErrorCode.VALIDATION_ERROR, "Score threshold not met", false, {
  score: 45,
  threshold: 70,
  criteria: ["experience", "skills"],
})
```

4. **Mark retryable correctly:**

```typescript
// External service error - might recover
return this.failure(StepErrorCode.EXTERNAL_SERVICE_ERROR, msg, true)

// Missing data - won't recover
return this.failure(StepErrorCode.RESOURCE_NOT_FOUND, msg, false)
```

### For Journey Designers

1. **Configure retries for external steps:**

```json
{
  "type": "ANALYZE_CV",
  "maxRetries": 3,
  "retryDelayMs": 2000,
  "timeoutSeconds": 90
}
```

2. **Use failure branches for business logic:**

```json
{
  "type": "ANALYZE_CV",
  "onFailureStepId": "send-rejection-email"
}
```

3. **Set reasonable timeouts:**

- Too short: Legitimate operations fail
- Too long: Users wait forever for feedback

---

## Error Flow Diagram

```mermaid
flowchart TD
    EXEC[Execute Step] --> RESULT{Result?}

    RESULT -->|Success| NEXT[Continue to next step]
    RESULT -->|Failure| RETRYABLE{Error retryable?}

    RETRYABLE -->|No| HAS_BRANCH{Has onFailureStepId?}
    HAS_BRANCH -->|Yes| BRANCH[Follow failure branch]
    HAS_BRANCH -->|No| FAIL[Execution FAILS]

    RETRYABLE -->|Yes| COUNT{Retries remaining?}
    COUNT -->|Yes| DELAY[Wait with backoff]
    DELAY --> EXEC
    COUNT -->|No| HAS_BRANCH
```

---

## Related Documents

- [05 - Step Executors](./05-step-executors.md) - How executors handle errors
- [06 - Branching Logic](./06-branching-logic.md) - Failure branch handling
- [04 - Execution Engine](./04-execution-engine.md) - Retry orchestration

---

## Source Files

- `src/journeys/execution/services/retry-strategy.service.ts`
- `src/journeys/execution/services/step-execution.service.ts`
- `src/journeys/execution/interfaces/step-executor.interface.ts`
- `src/journeys/execution/errors/step-errors.ts`

---

_Last updated: December 2024_
