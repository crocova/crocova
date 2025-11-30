import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { TeamsController } from "./controllers/teams.controller"
import { TeamsRepository } from "./repositories/teams.repository"
import { TeamsService } from "./services/teams.service"

@Module({
  imports: [OrganizationsModule],
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  exports: [TeamsService],
})
export class TeamsModule {}
