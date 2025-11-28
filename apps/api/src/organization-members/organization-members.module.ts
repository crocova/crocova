import { Module } from "@nestjs/common"
import { OrganizationMembersService } from "./organization-members.service"
import { OrganizationMembersController } from "./organization-members.controller"
import { OrganizationsModule } from "../organizations/organizations.module"
import { AuditModule } from "../audit/audit.module"

@Module({
  imports: [OrganizationsModule, AuditModule],
  controllers: [OrganizationMembersController],
  providers: [OrganizationMembersService],
  exports: [OrganizationMembersService],
})
export class OrganizationMembersModule {}
