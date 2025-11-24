import "dotenv/config"
import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module"
import { ValidationPipe } from "@nestjs/common"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || "http://localhost:3003",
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
    .setVersion("1.3.3")
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup("docs", app, document)

  const port = process.env.PORT || 4000
  await app.listen(port)
  console.log(`🚀 API Server running on http://localhost:${port}`)
  console.log(`📚 API Docs available at http://localhost:${port}/docs`)
}
bootstrap()
