import { Module } from "@nestjs/common"
import { TeamMembersService } from "./team-members.service"
import { TeamMembersController } from "./team-members.controller"
import { TeamsModule } from "../teams/teams.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { AuditModule } from "../audit/audit.module"

@Module({
  imports: [TeamsModule, OrganizationsModule, AuditModule],
  controllers: [TeamMembersController],
  providers: [TeamMembersService],
  exports: [TeamMembersService],
})
export class TeamMembersModule {}
