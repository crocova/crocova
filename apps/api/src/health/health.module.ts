import { Module } from "@nestjs/common"

import { PrismaModule } from "../prisma/prisma.module"
import { HealthController } from "./health.controller"
import { HealthService } from "./health.service"
import { HealthRepository } from "./repositories/health.repository"

@Module({
  imports: [PrismaModule],
  controllers: [HealthController],
  providers: [HealthService, HealthRepository],
  exports: [HealthService],
})
export class HealthModule {}
