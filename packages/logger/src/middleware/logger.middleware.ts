import { Inject, Injectable, Logger, NestMiddleware } from "@nestjs/common"
import { Request, Response } from "express"
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston"

import { CrocovaLogger } from "../services/crocova-logger.service"

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger: CrocovaLogger

  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly winstonLogger: Logger
  ) {
    this.logger = new CrocovaLogger(this.winstonLogger, "HTTP")
  }

  use(request: Request, response: Response, next: () => void): void {
    const { method, baseUrl } = request
    const startTime = Date.now()

    // Listen for the response to finish to log completion
    response.on("finish", () => {
      const duration = Date.now() - startTime
      const { statusCode } = response
      const logMessage = `${method} ${baseUrl} - ${statusCode} - ${duration}ms`

      // Use appropriate log level based on status code
      if (statusCode >= 500) {
        this.logger.error(logMessage)
      } else if (statusCode >= 400) {
        this.logger.warn(logMessage)
      } else {
        this.logger.log(logMessage)
      }
    })

    next()
  }
}
