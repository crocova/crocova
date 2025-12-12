import { Injectable } from "@nestjs/common"

import { StepError, StepErrorCode } from "../interfaces"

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

  /**
   * Check if an error code is inherently retryable
   *
   * @param errorCode - The error code to check
   * @returns true if the error type is retryable
   */
  isRetryableErrorCode(errorCode: StepErrorCode): boolean {
    const retryableErrors: StepErrorCode[] = [
      StepErrorCode.TIMEOUT,
      StepErrorCode.EXTERNAL_SERVICE_ERROR,
      StepErrorCode.RATE_LIMITED,
      StepErrorCode.NETWORK_ERROR,
    ]

    return retryableErrors.includes(errorCode)
  }

  /**
   * Get recommended max retries for a given error code
   * Some errors might need fewer retries than others
   *
   * @param errorCode - The error code
   * @param defaultMaxRetries - Default max retries if not specified
   * @returns Recommended max retries
   */
  getRecommendedMaxRetries(errorCode: StepErrorCode, defaultMaxRetries: number = 3): number {
    switch (errorCode) {
      case StepErrorCode.RATE_LIMITED:
        // Rate limits might need more retries with longer delays
        return Math.max(defaultMaxRetries, 5)
      case StepErrorCode.TIMEOUT:
        // Timeouts might indicate systemic issues, don't retry too many times
        return Math.min(defaultMaxRetries, 2)
      default:
        return defaultMaxRetries
    }
  }

  /**
   * Get recommended base delay for a given error code
   *
   * @param errorCode - The error code
   * @param defaultDelayMs - Default delay if not specified
   * @returns Recommended base delay in milliseconds
   */
  getRecommendedBaseDelay(errorCode: StepErrorCode, defaultDelayMs: number = 1000): number {
    switch (errorCode) {
      case StepErrorCode.RATE_LIMITED:
        // Rate limits often benefit from longer initial delays
        return Math.max(defaultDelayMs, 5000)
      case StepErrorCode.TIMEOUT:
        // Timeouts might resolve quickly, use shorter delay
        return Math.max(defaultDelayMs, 2000)
      case StepErrorCode.NETWORK_ERROR:
        // Network errors often resolve within seconds
        return defaultDelayMs
      default:
        return defaultDelayMs
    }
  }
}
