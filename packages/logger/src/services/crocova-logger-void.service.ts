/* eslint-disable @typescript-eslint/no-unused-vars */
import { randomUUID } from "crypto"

import { Injectable, LoggerService } from "@nestjs/common"

@Injectable()
export class CrocovaLoggerVoid implements LoggerService {
  private traceId: string

  /**
   * Creates a new CrocovaLoggerVoid instance.
   * @param context - The context or feature name for this logger instance.
   */
  constructor(private context: string) {
    this.context = context
    this.traceId = randomUUID()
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
   * Void implementation of the log method to prevent actual logging.
   * @param message - The message to log.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  log(message: any, ...optionalParams: any[]): void {
    return
  }

  /**
   * Void implementation of the error method to prevent actual logging.
   * @param message - The error message or Error object.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error(message: any, ...optionalParams: any[]) {
    return
  }

  /**
   * Void implementation of the warn method to prevent actual logging.
   * @param message - The warning message.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  warn(message: any, ...optionalParams: any[]) {
    return
  }

  /**
   * void implementation of the debug method to prevent actual logging.
   * @param message - The debug message.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  debug(message: any, ...optionalParams: any[]) {
    return
  }

  /**
   * Void implementation of the verbose method to prevent actual logging.
   * @param message - The verbose message.
   * @param optionalParams - Additional parameters to log.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  verbose(message: any, ...optionalParams: any[]) {
    return
  }
}
