import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PermissionsModule } from "../permissions/permissions.module"
import { S3Module } from "../s3/s3.module"
import { OrganizationsController } from "./controllers/organizations.controller"
import { OrganizationEventsRepository } from "./repositories/organization-events.repository"
import { OrganizationsRepository } from "./repositories/organizations.repository"
import { OrganizationEventsService } from "./services/organization-events.service"
import { OrganizationsService } from "./services/organizations.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["OrganizationEventsService"]),
    S3Module,
    PermissionsModule,
  ],
  controllers: [OrganizationsController],
  providers: [
    OrganizationsService,
    OrganizationEventsService,
    OrganizationsRepository,
    OrganizationEventsRepository,
  ],
  exports: [OrganizationsService, OrganizationEventsService],
})
export class OrganizationsModule {}
