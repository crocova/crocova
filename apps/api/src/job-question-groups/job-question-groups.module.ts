import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { JobQuestionGroupsController } from "./controllers/job-question-groups.controller"
import { JobQuestionGroupsRepository } from "./repositories/job-question-groups.repository"
import { JobQuestionGroupsService } from "./services/job-question-groups.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["JobQuestionGroupsService"]), OrganizationsModule],
  controllers: [JobQuestionGroupsController],
  providers: [JobQuestionGroupsService, JobQuestionGroupsRepository],
  exports: [JobQuestionGroupsService],
})
export class JobQuestionGroupsModule {}
