import { Module } from "@nestjs/common"
import { OrganizationsService } from "./organizations.service"
import { OrganizationsController } from "./organizations.controller"
import { OrganizationEventsService } from "./organization-events.service"

@Module({
  controllers: [OrganizationsController],
  providers: [OrganizationsService, OrganizationEventsService],
  exports: [OrganizationsService, OrganizationEventsService],
})
export class OrganizationsModule {}
