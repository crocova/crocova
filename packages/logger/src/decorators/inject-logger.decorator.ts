import { Inject } from "@nestjs/common"

import { getLoggerToken } from "../provider/crocova-logger.provider"

/**
 * Property decorator to inject a context-aware CrocovaLogger instance.
 * Automatically uses the class name as the logger context.
 *
 * Usage:
 *   @InjectLogger()
 *   private readonly logger: CrocovaLogger;
 */
export function InjectLogger(): PropertyDecorator {
  return (target: object, propertyKey: string | symbol) => {
    const className = target.constructor.name
    Inject(getLoggerToken(className))(target, propertyKey)
  }
}
