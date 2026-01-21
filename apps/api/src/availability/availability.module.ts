import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { CalendarModule } from "../calendar/calendar.module"
import { InterviewerPoolsModule } from "../interviewer-pools/interviewer-pools.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { SchedulingRepository } from "../scheduling/repositories/scheduling.repository"
import { AvailabilityController } from "./controllers/availability.controller"
import { AvailabilityRepository } from "./repositories/availability.repository"
import { AvailabilityValidationService } from "./services/availability-validation.service"
import { AvailabilityService } from "./services/availability.service"
import { ConflictDetectionService } from "./services/conflict-detection.service"
import { SlotGenerationService } from "./services/slot-generation.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature([
      "AvailabilityService",
      "AvailabilityValidationService",
      "SlotGenerationService",
      "ConflictDetectionService",
    ]),
    OrganizationsModule,
    InterviewerPoolsModule,
    CalendarModule,
  ],
  controllers: [AvailabilityController],
  providers: [
    AvailabilityService,
    AvailabilityValidationService,
    SlotGenerationService,
    ConflictDetectionService,
    AvailabilityRepository,
    SchedulingRepository,
  ],
  exports: [
    AvailabilityService,
    AvailabilityValidationService,
    SlotGenerationService,
    ConflictDetectionService,
  ],
})
export class AvailabilityModule {}
