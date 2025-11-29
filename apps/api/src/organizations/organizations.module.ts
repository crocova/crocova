import { Module } from "@nestjs/common"
import { OrganizationsService } from "./services/organizations.service"
import { OrganizationsController } from "./controllers/organizations.controller"
import { OrganizationEventsService } from "./services/organization-events.service"
import { OrganizationsRepository } from "./repositories/organizations.repository"
import { OrganizationEventsRepository } from "./repositories/organization-events.repository"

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
