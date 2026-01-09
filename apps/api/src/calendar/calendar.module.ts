import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { SchedulingModule } from "../scheduling/scheduling.module"
import { UsersModule } from "../users/users.module"
import { GoogleCalendarService } from "./google-calendar.service"
import { CalendarEventListener } from "./listeners/calendar-event.listener"

@Module({
  imports: [
    UsersModule,
    SchedulingModule,
    CrocovaLoggerModule.forFeature(["GoogleCalendarService", "CalendarEventListener"]),
  ],
  providers: [GoogleCalendarService, CalendarEventListener],
  exports: [GoogleCalendarService],
})
export class CalendarModule {}
