import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { TeamsController } from "./controllers/teams.controller"
import { TeamsRepository } from "./repositories/teams.repository"
import { TeamsService } from "./services/teams.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["TeamsService"]),
    OrganizationsModule,
    PermissionsModule,
  ],
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  exports: [TeamsService],
})
export class TeamsModule {}
