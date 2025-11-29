import { Module } from "@nestjs/common"
import { OrganizationInvitationsService } from "./services/organization-invitations.service"
import { OrganizationInvitationsController } from "./controllers/organization-invitations.controller"
import { OrganizationInvitationsRepository } from "./repositories/organization-invitations.repository"
import { OrganizationsModule } from "../organizations/organizations.module"
import { EmailModule } from "../email/email.module"

@Module({
  imports: [OrganizationsModule, EmailModule],
  controllers: [OrganizationInvitationsController],
  providers: [OrganizationInvitationsService, OrganizationInvitationsRepository],
  exports: [OrganizationInvitationsService],
})
export class OrganizationInvitationsModule {}
