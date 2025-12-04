import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { JobPostingsController } from "./controllers/job-postings.controller"
import { PublicJobPostingsController } from "./controllers/public-job-postings.controller"
import { JobPostingEventsRepository } from "./repositories/job-posting-events.repository"
import { JobPostingsRepository } from "./repositories/job-postings.repository"
import { JobPostingEventsService } from "./services/job-posting-events.service"
import { JobPostingsService } from "./services/job-postings.service"

@Module({
  imports: [OrganizationsModule],
  controllers: [JobPostingsController, PublicJobPostingsController],
  providers: [
    JobPostingsService,
    JobPostingsRepository,
    JobPostingEventsService,
    JobPostingEventsRepository,
  ],
  exports: [JobPostingsService],
})
export class JobPostingsModule {}
