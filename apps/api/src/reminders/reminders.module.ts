import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { EmailModule } from "../email/email.module"
import { SchedulingRepository } from "../scheduling/repositories/scheduling.repository"
import { InterviewScheduledListener } from "./listeners/interview-scheduled.listener"
import { ReminderDueListener } from "./listeners/reminder-due.listener"
import { ReminderRepository } from "./repositories/reminder.repository"
import { ReminderProcessorService } from "./services/reminder-processor.service"
import { ReminderSchedulerService } from "./services/reminder-scheduler.service"

@Module({
  imports: [
    EmailModule,
    CrocovaLoggerModule.forFeature([
      "ReminderSchedulerService",
      "ReminderProcessorService",
      "InterviewScheduledListener",
      "ReminderDueListener",
    ]),
  ],
  providers: [
    ReminderRepository,
    SchedulingRepository,
    ReminderSchedulerService,
    ReminderProcessorService,
    InterviewScheduledListener,
    ReminderDueListener,
  ],
  exports: [ReminderSchedulerService],
})
export class RemindersModule {}
