import { forwardRef, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { EmailModule } from "../email/email.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { SchedulingModule } from "../scheduling/scheduling.module"
import { InterviewScheduledListener } from "./listeners/interview-scheduled.listener"
import { ReminderDueListener } from "./listeners/reminder-due.listener"
import { ReminderRepository } from "./repositories/reminder.repository"
import { ReminderProcessorService } from "./services/reminder-processor.service"
import { ReminderSchedulerService } from "./services/reminder-scheduler.service"

@Module({
  imports: [
    EmailModule,
    // Use forwardRef to handle potential circular dependency with SchedulingModule
    forwardRef(() => SchedulingModule),
    // Import OrganizationsModule to access org settings for reminders
    OrganizationsModule,
    CrocovaLoggerModule.forFeature([
      "ReminderSchedulerService",
      "ReminderProcessorService",
      "InterviewScheduledListener",
      "ReminderDueListener",
    ]),
  ],
  providers: [
    ReminderRepository,
    // SchedulingRepository is now imported from SchedulingModule (single instance)
    ReminderSchedulerService,
    ReminderProcessorService,
    InterviewScheduledListener,
    ReminderDueListener,
  ],
  exports: [ReminderSchedulerService],
})
export class RemindersModule {}
