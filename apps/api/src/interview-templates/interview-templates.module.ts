import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PermissionsModule } from "../permissions/permissions.module"
import { InterviewTemplatesController } from "./controllers/interview-templates.controller"
import { InterviewTemplatesRepository } from "./repositories/interview-templates.repository"
import { InterviewTemplatesService } from "./services/interview-templates.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["InterviewTemplatesService"]), PermissionsModule],
  controllers: [InterviewTemplatesController],
  providers: [InterviewTemplatesService, InterviewTemplatesRepository],
  exports: [InterviewTemplatesService],
})
export class InterviewTemplatesModule {}
