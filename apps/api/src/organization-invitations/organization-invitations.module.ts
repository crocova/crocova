import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { EmailModule } from "../email/email.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { OrganizationInvitationsController } from "./controllers/organization-invitations.controller"
import { OrganizationInvitationsRepository } from "./repositories/organization-invitations.repository"
import { OrganizationInvitationsService } from "./services/organization-invitations.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["OrganizationInvitationsService"]),
    OrganizationsModule,
    EmailModule,
    PermissionsModule,
  ],
  controllers: [OrganizationInvitationsController],
  providers: [OrganizationInvitationsService, OrganizationInvitationsRepository],
  exports: [OrganizationInvitationsService],
})
export class OrganizationInvitationsModule {}
