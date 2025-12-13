import { randomUUID } from "crypto"

import { Inject, Injectable, Logger, LoggerService } from "@nestjs/common"
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston"

/**
 * CrocovaLogger is a NestJS-compatible logger service that wraps a Winston logger instance.
 *
 * It provides context-aware logging methods (log, error, warn, debug, verbose) and can be injected
 * into your services or controllers. Use this class to standardize logging output and include
 * contextual information for better traceability.
 *
 * Example usage:
 *   constructor(
 *
 * private readonly logger: CrocovaLogger) {}
 *   this.logger.log('Hello world');
 */
@Injectable()
export class CrocovaLogger implements LoggerService {
  private traceId: string
  private meta: Record<string, unknown>

  /**
   * Creates a new CrocovaLogger instance.
   * @param logger - The injected Winston logger instance.
   * @param context - The context or feature name for this logger instance.
   */
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: Logger,
    private context: string
  ) {
    this.context = context
    this.traceId = randomUUID()
    this.meta = { traceId: this.traceId, context: this.context }
  }

  /**
   * Sets the context for this logger instance.
   * @param context - The new context string.
   */
  setContext(context: string) {
    this.context = context
  }

  /**
   * Sets a custom traceId for this logger instance (optional).
   * @param traceId - The trace ID to use for grouping logs.
   */
  setTraceId(traceId: string) {
    this.traceId = traceId
  }

  /**
   * Gets the current traceId for this logger instance.
   */
  getTraceId(): string {
    return this.traceId
  }

  /**
   * Logs a standard message at the 'log' level.
   * @param message - The message to log.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  log(message: any, ...optionalParams: any[]) {
    // if (this.context === 'Bootstrap') {
    //   return;
    // }
    this.logger.log(message, { ...this.meta })
    for (const param of optionalParams) {
      this.logger.log(param, { ...this.meta })
    }
  }

  /**
   * Logs an error message or Error object at the 'error' level.
   * @param message - The error message or Error object.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error(message: any, ...optionalParams: any[]) {
    this.logger.error(message, null, { ...this.meta })
    for (const param of optionalParams) {
      this.logger.error(param, null, { ...this.meta })
    }
  }

  /**
   * Logs a warning message at the 'warn' level.
   * @param message - The warning message.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  warn(message: any, ...optionalParams: any[]) {
    this.logger.warn(message, { ...this.meta })
    for (const param of optionalParams) {
      this.logger.warn(param, { ...this.meta })
    }
  }

  /**
   * Logs a debug message at the 'debug' level.
   * @param message - The debug message.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  debug(message: any, ...optionalParams: any[]) {
    this.logger.debug(message, { ...this.meta })
    for (const param of optionalParams) {
      this.logger.debug(param, { ...this.meta })
    }
  }

  /**
   * Logs a verbose message at the 'verbose' level.
   * @param message - The verbose message.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  verbose(message: any, ...optionalParams: any[]) {
    this.logger.verbose(message, { ...this.meta })
    for (const param of optionalParams) {
      this.logger.verbose(param, { ...this.meta })
    }
  }
}
