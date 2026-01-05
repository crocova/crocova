import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { InterviewerPoolsModule } from "../interviewer-pools/interviewer-pools.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { BookingController } from "./controllers/booking.controller"
import { SchedulingController } from "./controllers/scheduling.controller"
import { SchedulingRepository } from "./repositories/scheduling.repository"
import { SchedulingService } from "./services/scheduling.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["SchedulingService"]),
    OrganizationsModule,
    InterviewerPoolsModule,
  ],
  controllers: [SchedulingController, BookingController],
  providers: [SchedulingService, SchedulingRepository],
  exports: [SchedulingService, SchedulingRepository],
})
export class SchedulingModule {}
