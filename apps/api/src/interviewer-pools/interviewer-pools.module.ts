import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { AvailabilityRepository } from "../availability/repositories/availability.repository"
import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { SchedulingRepository } from "../scheduling/repositories/scheduling.repository"
import { InterviewerPoolsController } from "./controllers/interviewer-pools.controller"
import { InterviewerPoolsRepository } from "./repositories/interviewer-pools.repository"
import { InterviewerPoolsService } from "./services/interviewer-pools.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["InterviewerPoolsService"]),
    OrganizationsModule,
    PermissionsModule,
  ],
  controllers: [InterviewerPoolsController],
  providers: [
    InterviewerPoolsService,
    InterviewerPoolsRepository,
    AvailabilityRepository,
    SchedulingRepository,
  ],
  exports: [InterviewerPoolsService, InterviewerPoolsRepository],
})
export class InterviewerPoolsModule {}
