import { forwardRef, Module } from "@nestjs/common"

import { DepartmentsRepository } from "../departments/repositories/departments.repository"
import { EmailTemplatesModule } from "../email-templates/email-templates.module"
import { S3Module } from "../s3/s3.module"
import { OrganizationsController } from "./controllers/organizations.controller"
import { OrganizationEventsRepository } from "./repositories/organization-events.repository"
import { OrganizationsRepository } from "./repositories/organizations.repository"
import { OrganizationEventsService } from "./services/organization-events.service"
import { OrganizationsService } from "./services/organizations.service"

@Module({
  imports: [S3Module, forwardRef(() => EmailTemplatesModule)],
  controllers: [OrganizationsController],
  providers: [
    OrganizationsService,
    OrganizationEventsService,
    OrganizationsRepository,
    OrganizationEventsRepository,
    DepartmentsRepository,
  ],
  exports: [OrganizationsService, OrganizationEventsService],
})
export class OrganizationsModule {}
