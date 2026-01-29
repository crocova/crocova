import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { ApplicantsModule } from "../applicants/applicants.module"
import { JobPostingsModule } from "../job-postings/job-postings.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { ApplicationsController } from "./controllers/applications.controller"
import { PublicApplicationsController } from "./controllers/public-applications.controller"
import { ApplicationEventsRepository } from "./repositories/application-events.repository"
import { ApplicationsRepository } from "./repositories/applications.repository"
import { ApplicationEventsService } from "./services/application-events.service"
import { ApplicationsService } from "./services/applications.service"

@Module({
  imports: [
    OrganizationsModule,
    ApplicantsModule,
    JobPostingsModule,
    CrocovaLoggerModule.forFeature(["ApplicationsService", "ApplicationEventsService"]),
    PermissionsModule,
  ],
  controllers: [ApplicationsController, PublicApplicationsController],
  providers: [
    ApplicationsService,
    ApplicationsRepository,
    ApplicationEventsService,
    ApplicationEventsRepository,
  ],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
