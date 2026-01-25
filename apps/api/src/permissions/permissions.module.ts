import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PrismaModule } from "../prisma/prisma.module"
import { CaslAbilityFactory } from "./casl-ability.factory"
import { PermissionsController } from "./controllers/permissions.controller"
import { PermissionsGuard } from "./guards/permissions.guard"
import { PermissionsRepository } from "./repositories/permissions.repository"
import { PermissionsService } from "./services/permissions.service"

@Module({
  imports: [PrismaModule, CrocovaLoggerModule.forFeature(["PermissionsService"])],
  controllers: [PermissionsController],
  providers: [CaslAbilityFactory, PermissionsGuard, PermissionsService, PermissionsRepository],
  exports: [CaslAbilityFactory, PermissionsGuard, PermissionsService, PermissionsRepository],
})
export class PermissionsModule {}
