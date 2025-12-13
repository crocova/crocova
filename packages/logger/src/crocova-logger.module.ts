import { DynamicModule, Module } from "@nestjs/common"
import { WinstonModule } from "nest-winston"
import * as winston from "winston"

import { createWinstonOptions } from "./config/crocova-logger.config"
import { LoggerMiddleware } from "./middleware/logger.middleware"
import { createCrocovaLoggerProvider } from "./provider/crocova-logger.provider"

/**
 * Check if running in test environment
 */
const isTestEnv = process.env.NODE_ENV === "test"

/**
 * CrocovaLoggerModule sets up Winston-based logging for your NestJS application.
 *
 * Import this module in your root or feature modules to enable context-aware logging.
 * The module also provides LoggerMiddleware for HTTP request logging.
 *
 * In test environment (NODE_ENV=test), logging is automatically silenced.
 *
 * Example usage in a feature module:
 *   @Module({
 *     imports: [CrocovaLoggerModule.forFeature(['MyFeature'])],
 *   })
 *   export class MyFeatureModule {}
 *
 * Example usage with HTTP middleware:
 *   @Module({
 *     imports: [CrocovaLoggerModule.forFeature(['App'])],
 *   })
 *   export class AppModule implements NestModule {
 *     configure(consumer: MiddlewareConsumer) {
 *       consumer.apply(LoggerMiddleware).forRoutes('*');
 *     }
 *   }
 */
@Module({
  imports: [
    WinstonModule.forRoot({
      levels: winston.config.npm.levels,
      transports: isTestEnv
        ? [new winston.transports.Console({ silent: true })]
        : [createWinstonOptions()],
    }),
  ],
  providers: [LoggerMiddleware],
  exports: [LoggerMiddleware, WinstonModule],
})
export class CrocovaLoggerModule {
  /**
   * Registers context-specific logger providers for the given features/modules.
   *
   * @param contexts - Array of context or feature names for the logger instances.
   * @param options - Optional configuration.
   * @param options.useVoidLogger - Force void logger usage. If not provided, auto-detects test env.
   * @returns A DynamicModule with the logger providers registered.
   *
   * Example:
   *   CrocovaLoggerModule.forFeature(['FeatureA', 'FeatureB'])
   */
  static forFeature(contexts: string[], options?: { useVoidLogger?: boolean }): DynamicModule {
    // Auto-detect test environment if useVoidLogger not explicitly set
    const useVoidLogger = options?.useVoidLogger ?? isTestEnv

    const providers = contexts.map((context) => createCrocovaLoggerProvider(context, useVoidLogger))
    return {
      module: CrocovaLoggerModule,
      providers: [...providers, LoggerMiddleware],
      exports: [...providers.map((p) => p.provide), LoggerMiddleware, WinstonModule],
    }
  }
}
