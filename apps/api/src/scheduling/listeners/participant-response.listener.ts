import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  PARTICIPANT_EVENTS,
  ParticipantRespondedEvent,
  RequiredParticipantDeclinedEvent,
} from "../events/participant.events"

/**
 * Listener for participant response events.
 *
 * Handles notifications when participants respond to interview invitations,
 * especially when required participants decline.
 */
@Injectable()
export class ParticipantResponseListener {
  constructor(
    @Inject(getLoggerToken(ParticipantResponseListener.name))
    private readonly logger: CrocovaLogger
  ) {}

  /**
   * Handle generic participant response events.
   * Logs the response for tracking purposes.
   */
  @OnEvent(PARTICIPANT_EVENTS.RESPONDED)
  async handleParticipantResponded(event: ParticipantRespondedEvent): Promise<void> {
    this.logger.log("Participant responded to interview invitation", {
      interviewId: event.interviewId,
      participantId: event.participantId,
      userId: event.userId,
      status: event.status,
      isRequired: event.isRequired,
      participantName: event.participantName,
      participantEmail: event.participantEmail,
    })

    // Future: Could emit notifications to other participants
    // Future: Could update analytics/reporting
  }

  /**
   * Handle when a required participant declines.
   * This is a critical event that may require organizer intervention.
   */
  @OnEvent(PARTICIPANT_EVENTS.REQUIRED_DECLINED)
  async handleRequiredParticipantDeclined(event: RequiredParticipantDeclinedEvent): Promise<void> {
    this.logger.warn("Required participant declined interview - organizer action may be needed", {
      interviewId: event.interviewId,
      participantId: event.participantId,
      userId: event.userId,
      participantName: event.participantName,
      participantEmail: event.participantEmail,
      declineReason: event.declineReason,
      organizationId: event.organizationId,
      interviewTitle: event.interviewTitle,
    })

    // Future enhancements:
    // 1. Send email notification to recruiter/organizer
    // 2. Trigger automatic interviewer replacement from pool
    // 3. Update interview status or add warning flag
    // 4. Create a task/notification in the dashboard
  }
}
