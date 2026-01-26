import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PermissionsModule } from "../permissions/permissions.module"
import { PrismaModule } from "../prisma/prisma.module"
import { RolesController } from "./controllers/roles.controller"
import { RolesRepository } from "./repositories/roles.repository"
import { RolesService } from "./services/roles.service"

@Module({
  imports: [PrismaModule, PermissionsModule, CrocovaLoggerModule.forFeature(["RolesService"])],
  controllers: [RolesController],
  providers: [RolesService, RolesRepository],
  exports: [RolesService, RolesRepository],
})
export class RolesModule {}
