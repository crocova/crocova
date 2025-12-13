# @crocova/logger

A logging package for Crocova applications built on NestJS using Winston.

Use property injection only if you do not need the logger in the constructor or early lifecycle hooks.

## ✨ Features

- Centralized logger for NestJS modules
- Preconfigured Winston transports with timestamps, colors, error stack traces, and JSON metadata
- Environment-driven log level and application name
- Support for context tags per log entry

## 📦 Installation

From the root of your monorepo or project:

```bash
npm install @crocova/logger
# or with Yarn
# yarn add @crocova/logger
```

Ensure peer dependencies are installed in your project:

```bash
npm install @nestjs/common @nestjs/config nest-winston winston
```

## 🔧 Environment Variables

| Variable        | Description                                             | Default                           |
| --------------- | ------------------------------------------------------- | --------------------------------- |
| `LOG_LEVEL`     | Minimum level to log (`error`, `warn`, `info`, `debug`) | `debug` (or `info` in production) |
| `APP_NAME`      | Identifier for your application printed in log messages | `crocova-app`                     |
| `LOGS_METADATA` | Include extra metadata in every log entry               | `false`                           |

You can set these in a `.env` file or through your deployment pipeline.

## 🚀 Usage in NestJS

1. Import the root logger module in your root module:

   ```typescript
   import { Module } from "@nestjs/common"

   import { CrocovaLoggerModule } from "@crocova/logger"

   @Module({
     imports: [CrocovaLoggerModule.forFeature(["App"])],
   })
   export class AppModule {}
   ```

2. To use CrocovaLogger as the global NestJS logger:

   ```typescript
   import { NestFactory } from "@nestjs/core"

   import { getLoggerToken } from "@crocova/logger"

   import { AppModule } from "./app.module"

   async function bootstrap() {
     const app = await NestFactory.create(AppModule, { bufferLogs: true })
     const logger = app.get(getLoggerToken("App"))
     app.useLogger(logger)
     logger.log("Initializing application...")
     await app.listen(3000)
   }

   bootstrap()
   ```

3. Register contextual loggers in feature modules or services:

   ```typescript
   import { Module } from "@nestjs/common"

   import { CrocovaLoggerModule } from "@crocova/logger"

   import { MyService } from "./my.service"

   @Module({
     imports: [CrocovaLoggerModule.forFeature([MyService.name])],
     providers: [MyService],
   })
   export class MyModule {}
   ```

4. Inject and use the logger via the `@InjectLogger()` decorator:

   ```typescript
   import { Injectable } from "@nestjs/common"

   import { CrocovaLogger, InjectLogger } from "@crocova/logger"

   @Injectable()
   export class MyService {
     @InjectLogger()
     private readonly logger: CrocovaLogger

     async doWork() {
       this.logger.log("Starting work")
       this.logger.debug("Work details", { extra: { foo: "bar" } })
     }
   }
   ```

## 🔧 HTTP Logging Middleware

The `LoggerMiddleware` provides automatic HTTP request logging with the following features:

- **Request Details**: Logs HTTP method, URL path, status code, and response time
- **Smart Log Levels**:
  - 5xx status codes → `error` level
  - 4xx status codes → `warn` level
  - 2xx/3xx status codes → `info` level
- **Self-contained**: Creates its own logger instance, no additional setup required

### Usage Example

```typescript
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common"

import { CrocovaLoggerModule, LoggerMiddleware } from "@crocova/logger"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["App"])],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply to all routes
    consumer.apply(LoggerMiddleware).forRoutes("*")

    // Or apply to specific routes
    // consumer.apply(LoggerMiddleware).forRoutes('api/*');
  }
}
```

### Sample Output

```
[2025-01-24 10:30:45] [HTTP] GET /api/users - 200 - 150ms
[2025-01-24 10:30:46] [HTTP] POST /api/users - 201 - 250ms
[2025-01-24 10:30:47] [HTTP] GET /api/users/invalid - 404 - 50ms
[2025-01-24 10:30:48] [HTTP] GET /api/error - 500 - 1000ms
```

## ⚠️ Note on Logger Injection

If you use property-based injection (e.g., `@InjectLogger() private readonly logger: CrocovaLogger;`), **the logger will not be available in the constructor, `OnModuleInit`, `OnApplicationBootstrap`, or any code called from those hooks**. This is because property injection in NestJS happens after the constructor has run, and may not be completed before early lifecycle hooks are called. Attempting to use the logger in these places will result in `TypeError: Cannot read properties of undefined (reading 'log')`.

**For maximum safety and compatibility, always use constructor injection if you need the logger in the constructor, OnModuleInit, OnApplicationBootstrap, or any code called from those hooks.**

```typescript
@Injectable()
export class MyService implements OnModuleInit {
  constructor(
    @Inject(getLoggerToken(MyService.name))
    private readonly logger: CrocovaLogger
  ) {}

  onModuleInit() {
    this.logger.log("Logger is available in OnModuleInit!")
  }
}
```

### API

`CrocovaLogger` extends Nest's built-in `Logger` and adds structured logging. Methods:

- `log(message: any, ...optionalParams: any[])`
- `error(message: any, ...optionalParams: any[])`
- `warn(message: any, ...optionalParams: any[])`
- `debug(message: any, ...optionalParams: any[])`
- `verbose(message: any, ...optionalParams: any[])`

> All methods accept multiple optional parameters (e.g., metadata objects, context overrides, error stacks) via `...optionalParams`.

**When to use each method**:

| Method    | Log Level | Use case                                                    |
| --------- | --------- | ----------------------------------------------------------- |
| `log`     | info      | General operational messages (e.g., application startup).   |
| `warn`    | warn      | Recoverable issues or warnings (e.g., deprecated features). |
| `error`   | error     | Exceptions and unrecoverable errors.                        |
| `debug`   | debug     | Detailed debugging information during development.          |
| `verbose` | verbose   | Highly detailed trace logs, useful for deep diagnostics.    |

## 📄 License

```text
🔒 Private and proprietary. © 2025 Crocova. All rights reserved.
```
