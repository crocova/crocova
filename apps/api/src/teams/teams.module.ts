import { Module } from "@nestjs/common"
import { TeamsService } from "./services/teams.service"
import { TeamsController } from "./controllers/teams.controller"
import { TeamsRepository } from "./repositories/teams.repository"
import { OrganizationsModule } from "../organizations/organizations.module"

@Module({
  imports: [OrganizationsModule],
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  exports: [TeamsService],
})
export class TeamsModule {}
