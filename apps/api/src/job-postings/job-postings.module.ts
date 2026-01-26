import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { JobPostingsController } from "./controllers/job-postings.controller"
import { PublicJobPostingsController } from "./controllers/public-job-postings.controller"
import { JobPostingEventsRepository } from "./repositories/job-posting-events.repository"
import { JobPostingVersionsRepository } from "./repositories/job-posting-versions.repository"
import { JobPostingsRepository } from "./repositories/job-postings.repository"
import { JobPostingEventsService } from "./services/job-posting-events.service"
import { JobPostingVersionsService } from "./services/job-posting-versions.service"
import { JobPostingsService } from "./services/job-postings.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature([
      "JobPostingsService",
      "JobPostingEventsService",
      "JobPostingVersionsService",
    ]),
    OrganizationsModule,
    PermissionsModule,
  ],
  controllers: [JobPostingsController, PublicJobPostingsController],
  providers: [
    JobPostingsService,
    JobPostingsRepository,
    JobPostingEventsService,
    JobPostingEventsRepository,
    JobPostingVersionsService,
    JobPostingVersionsRepository,
  ],
  exports: [JobPostingsService],
})
export class JobPostingsModule {}
