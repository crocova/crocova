import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { TeamsModule } from "../teams/teams.module"
import { TeamMembersController } from "./controllers/team-members.controller"
import { TeamMembersRepository } from "./repositories/team-members.repository"
import { TeamMembersService } from "./services/team-members.service"

@Module({
  imports: [TeamsModule, OrganizationsModule],
  controllers: [TeamMembersController],
  providers: [TeamMembersService, TeamMembersRepository],
  exports: [TeamMembersService],
})
export class TeamMembersModule {}
