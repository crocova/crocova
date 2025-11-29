import { Module } from "@nestjs/common"
import { TeamMembersService } from "./team-members.service"
import { TeamMembersController } from "./team-members.controller"
import { TeamsModule } from "../teams/teams.module"
import { OrganizationsModule } from "../organizations/organizations.module"

@Module({
  imports: [TeamsModule, OrganizationsModule],
  controllers: [TeamMembersController],
  providers: [TeamMembersService],
  exports: [TeamMembersService],
})
export class TeamMembersModule {}
