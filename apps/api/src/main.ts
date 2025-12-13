import { Logger, ValidationPipe } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import * as basicAuth from "express-basic-auth"

import { AppModule } from "./app.module"
import { DocsConfig } from "./config/configuration"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const configService = app.get(ConfigService)
  const logger = new Logger("Bootstrap")

  // Enable CORS
  app.enableCors({
    origin: configService.get<string>("app.frontendUrl"),
    credentials: true,
  })

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    })
  )

  // Swagger API documentation with optional basic auth protection croco123
  const docsConfig = configService.get<DocsConfig>("app.docs")
  if (docsConfig?.enabled) {
    app.use(
      ["/docs", "/docs-json"],
      basicAuth({
        challenge: true,
        users: { [docsConfig.username]: docsConfig.password },
      })
    )
  }

  const config = new DocumentBuilder()
    .setTitle("Crocova API")
    .setDescription("The Crocova API documentation")
    .setVersion(configService.get<string>("app.version") || "1.0.0")
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup("docs", app, document)

  const port = configService.get<number>("server.port")
  await app.listen(port)
  logger.log(`API Server running on http://localhost:${port}`)
  logger.log(`API Docs available at http://localhost:${port}/docs`)
}
bootstrap()
