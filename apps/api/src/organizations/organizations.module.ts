import { Module } from "@nestjs/common"

import { OrganizationsController } from "./controllers/organizations.controller"
import { OrganizationEventsRepository } from "./repositories/organization-events.repository"
import { OrganizationsRepository } from "./repositories/organizations.repository"
import { OrganizationEventsService } from "./services/organization-events.service"
import { OrganizationsService } from "./services/organizations.service"

@Module({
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
