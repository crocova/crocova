import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PrismaModule } from "../prisma/prisma.module"
import { HealthController } from "./health.controller"
import { HealthService } from "./health.service"
import { HealthRepository } from "./repositories/health.repository"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["HealthService"]), PrismaModule],
  controllers: [HealthController],
  providers: [HealthService, HealthRepository],
  exports: [HealthService],
})
export class HealthModule {}
