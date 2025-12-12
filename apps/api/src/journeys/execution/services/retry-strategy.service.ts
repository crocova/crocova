import { Injectable } from "@nestjs/common"

import { StepError } from "../interfaces"

/**
 * Result of retry decision
 */
export interface RetryDecision {
  shouldRetry: boolean
  delayMs: number
  reason: string
}

/**
 * Service for calculating retry decisions with exponential backoff
 * Follows Single Responsibility Principle - only handles retry logic
 */
@Injectable()
export class RetryStrategyService {
  /** Maximum delay between retries (5 minutes) */
  private readonly MAX_DELAY_MS = 300000

  /** Default base delay if not specified */
  private readonly DEFAULT_BASE_DELAY_MS = 1000

  /** Jitter factor (0.5 = up to 50% additional random delay) */
  private readonly JITTER_FACTOR = 0.5

  /**
   * Determine if a step should be retried based on error and retry configuration
   *
   * @param error - The error that occurred
   * @param currentRetryCount - Current number of retries (0-indexed)
   * @param maxRetries - Maximum allowed retries
   * @param baseDelayMs - Base delay for exponential backoff
   * @returns RetryDecision with shouldRetry, delayMs, and reason
   */
  shouldRetry(
    error: StepError,
    currentRetryCount: number,
    maxRetries: number,
    baseDelayMs: number = this.DEFAULT_BASE_DELAY_MS
  ): RetryDecision {
    // Check if error is retryable
    if (!error.retryable) {
      return {
        shouldRetry: false,
        delayMs: 0,
        reason: `Error type ${error.code} is not retryable`,
      }
    }

    // Check retry count
    if (currentRetryCount >= maxRetries) {
      return {
        shouldRetry: false,
        delayMs: 0,
        reason: `Max retries (${maxRetries}) exceeded`,
      }
    }

    // Calculate delay with exponential backoff + jitter
    const delayMs = this.calculateDelay(currentRetryCount, baseDelayMs)

    return {
      shouldRetry: true,
      delayMs,
      reason: `Retry ${currentRetryCount + 1}/${maxRetries} after ${delayMs}ms`,
    }
  }

  /**
   * Calculate delay with exponential backoff and jitter
   *
   * Formula: min(baseDelay * 2^retryCount + jitter, maxDelay)
   *
   * @param retryCount - Current retry attempt (0-indexed)
   * @param baseDelayMs - Base delay in milliseconds
   * @returns Delay in milliseconds
   */
  calculateDelay(retryCount: number, baseDelayMs: number = this.DEFAULT_BASE_DELAY_MS): number {
    // Exponential backoff: baseDelay * 2^retryCount
    const exponentialDelay = baseDelayMs * Math.pow(2, retryCount)

    // Add jitter: up to JITTER_FACTOR * baseDelayMs
    const jitter = Math.random() * baseDelayMs * this.JITTER_FACTOR

    // Cap at maximum delay
    return Math.min(exponentialDelay + jitter, this.MAX_DELAY_MS)
  }

}
