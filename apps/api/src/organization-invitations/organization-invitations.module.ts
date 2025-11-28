import { Module } from "@nestjs/common"
import { OrganizationInvitationsService } from "./organization-invitations.service"
import { OrganizationInvitationsController } from "./organization-invitations.controller"
import { OrganizationsModule } from "../organizations/organizations.module"
import { AuditModule } from "../audit/audit.module"
import { EmailModule } from "../email/email.module"

@Module({
  imports: [OrganizationsModule, AuditModule, EmailModule],
  controllers: [OrganizationInvitationsController],
  providers: [OrganizationInvitationsService],
  exports: [OrganizationInvitationsService],
})
export class OrganizationInvitationsModule {}
