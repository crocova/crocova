import { ValidationPipe } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"

import { AppModule } from "./app.module"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const configService = app.get(ConfigService)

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

  // Swagger API documentation
  const config = new DocumentBuilder()
    .setTitle("Crocova API")
    .setDescription("The Crocova API documentation")
    .setVersion(configService.get<string>("app.version"))
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup("docs", app, document)

  const port = configService.get<number>("server.port")
  await app.listen(port)
  console.log(`🚀 API Server running on http://localhost:${port} 🔥🔥`)
  console.log(`📚 API Docs available at http://localhost:${port}/docs`)
}
bootstrap()
