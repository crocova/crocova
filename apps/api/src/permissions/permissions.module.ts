import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PrismaModule } from "../prisma/prisma.module"
import { CaslAbilityFactory } from "./casl-ability.factory"
import { PermissionsController } from "./controllers/permissions.controller"
import { PermissionsGuard } from "./guards/permissions.guard"
import { PermissionsRepository } from "./repositories/permissions.repository"
import { PermissionLevelMapperService } from "./services/permission-level-mapper.service"
import { PermissionsService } from "./services/permissions.service"

@Module({
  imports: [PrismaModule, CrocovaLoggerModule.forFeature(["PermissionsService"])],
  controllers: [PermissionsController],
  providers: [
    CaslAbilityFactory,
    PermissionsGuard,
    PermissionsService,
    PermissionsRepository,
    PermissionLevelMapperService,
  ],
  exports: [
    CaslAbilityFactory,
    PermissionsGuard,
    PermissionsService,
    PermissionsRepository,
    PermissionLevelMapperService,
  ],
})
export class PermissionsModule {}
