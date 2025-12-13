import { FactoryProvider } from "@nestjs/common"
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston"

import { CrocovaLoggerVoid } from "../services/crocova-logger-void.service"
import { CrocovaLogger } from "../services/crocova-logger.service"

/**
 * Returns a unique injection token for a logger based on the given context.
 *
 * @param context - The context or feature name for the logger instance.
 * @returns A string token to be used for dependency injection.
 *
 * Example usage in a module:
 * @Injectable()
 * export class MyService {
 *   constructor(
 *     @Inject(getLoggerToken(MyService.name))
 *     private readonly logger: CrocovaLogger,
 *   ) {}
 *   async doWork() {
 *     this.logger.log('Starting work');
 *     this.logger.debug('Work details', { extra: { foo: 'bar' } });
 *   }
 * }
 */
export const getLoggerToken = (context: string) => `CrocovaLogger_${context}`

/**
 * Creates a NestJS provider for the CrocovaLogger service, scoped to the given context.
 *
 * @param context - The context or feature name for the logger instance.
 * @returns A FactoryProvider for the CrocovaLogger.
 *
 * Usage:
 *   Register this provider in your module to inject a context-specific logger.
 *
 * Example:
 *   @Module({
 *     providers: [createCrocovaLoggerProvider('MyFeature')],
 *   })
 *   export class MyFeatureModule {}
 */
export const createCrocovaLoggerProvider = (
  context: string,
  useVoidLogger: boolean = false
): FactoryProvider<CrocovaLogger | CrocovaLoggerVoid> => ({
  provide: getLoggerToken(context),
  useFactory: (logger) => {
    return useVoidLogger ? new CrocovaLoggerVoid(context) : new CrocovaLogger(logger, context)
  },
  inject: [WINSTON_MODULE_NEST_PROVIDER],
})
