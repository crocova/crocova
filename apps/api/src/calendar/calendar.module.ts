import { forwardRef, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { ExecutionModule } from "../journeys/execution/execution.module"
import { SchedulingModule } from "../scheduling/scheduling.module"
import { UsersModule } from "../users/users.module"
import { GoogleCalendarService } from "./google-calendar.service"
import { CalendarEventListener } from "./listeners/calendar-event.listener"
import { IcsCalendarInviteListener } from "./listeners/ics-calendar-invite.listener"
import { IcsCalendarInviteService } from "./services/ics-calendar-invite.service"

@Module({
  imports: [
    UsersModule,
    SchedulingModule,
    forwardRef(() => ExecutionModule),
    CrocovaLoggerModule.forFeature([
      "GoogleCalendarService",
      "CalendarEventListener",
      "IcsCalendarInviteService",
      "IcsCalendarInviteListener",
    ]),
  ],
  providers: [
    GoogleCalendarService,
    CalendarEventListener,
    IcsCalendarInviteService,
    IcsCalendarInviteListener,
  ],
  exports: [GoogleCalendarService, IcsCalendarInviteService],
})
export class CalendarModule {}
