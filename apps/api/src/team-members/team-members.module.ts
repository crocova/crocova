import { Module } from "@nestjs/common"
import { TeamMembersService } from "./services/team-members.service"
import { TeamMembersController } from "./controllers/team-members.controller"
import { TeamMembersRepository } from "./repositories/team-members.repository"
import { TeamsModule } from "../teams/teams.module"
import { OrganizationsModule } from "../organizations/organizations.module"

@Module({
  imports: [TeamsModule, OrganizationsModule],
  controllers: [TeamMembersController],
  providers: [TeamMembersService, TeamMembersRepository],
  exports: [TeamMembersService],
})
export class TeamMembersModule {}
