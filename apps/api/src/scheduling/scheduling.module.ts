import { forwardRef, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { AvailabilityModule } from "../availability/availability.module"
import { EmailModule } from "../email/email.module"
import { InterviewTemplatesModule } from "../interview-templates/interview-templates.module"
import { InterviewerPoolsModule } from "../interviewer-pools/interviewer-pools.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { BookingController } from "./controllers/booking.controller"
import { ParticipantResponseController } from "./controllers/participant-response.controller"
import { SchedulingController } from "./controllers/scheduling.controller"
import { ParticipantResponseListener } from "./listeners/participant-response.listener"
import { SchedulingRepository } from "./repositories/scheduling.repository"
import { SchedulingService } from "./services/scheduling.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["SchedulingService", "ParticipantResponseListener"]),
    OrganizationsModule,
    InterviewerPoolsModule,
    InterviewTemplatesModule,
    EmailModule,
    forwardRef(() => AvailabilityModule),
  ],
  controllers: [SchedulingController, BookingController, ParticipantResponseController],
  providers: [SchedulingService, SchedulingRepository, ParticipantResponseListener],
  exports: [SchedulingService, SchedulingRepository],
})
export class SchedulingModule {}
