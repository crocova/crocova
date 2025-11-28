import { Module } from "@nestjs/common"
import { TeamsService } from "./teams.service"
import { TeamsController } from "./teams.controller"
import { OrganizationsModule } from "../organizations/organizations.module"
import { AuditModule } from "../audit/audit.module"

@Module({
  imports: [OrganizationsModule, AuditModule],
  controllers: [TeamsController],
  providers: [TeamsService],
  exports: [TeamsService],
})
export class TeamsModule {}
