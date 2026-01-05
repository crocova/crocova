import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { InterviewerPoolsController } from "./controllers/interviewer-pools.controller"
import { InterviewerPoolsRepository } from "./repositories/interviewer-pools.repository"
import { InterviewerPoolsService } from "./services/interviewer-pools.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["InterviewerPoolsService"]), OrganizationsModule],
  controllers: [InterviewerPoolsController],
  providers: [InterviewerPoolsService, InterviewerPoolsRepository],
  exports: [InterviewerPoolsService, InterviewerPoolsRepository],
})
export class InterviewerPoolsModule {}
