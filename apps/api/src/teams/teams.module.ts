import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { TeamsController } from "./controllers/teams.controller"
import { TeamsRepository } from "./repositories/teams.repository"
import { TeamsService } from "./services/teams.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["TeamsService"]), OrganizationsModule],
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  exports: [TeamsService],
})
export class TeamsModule {}
