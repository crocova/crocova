import { ParticipantStatus } from "@prisma/client"

/**
 * Participant Event Types
 *
 * Events emitted when interview participants respond to invitations.
 */

export const PARTICIPANT_EVENTS = {
  RESPONDED: "participant.responded",
  REQUIRED_DECLINED: "participant.required.declined",
} as const

/**
 * Emitted when a participant responds to an interview invitation.
 */
export class ParticipantRespondedEvent {
  constructor(
    public readonly interviewId: string,
    public readonly participantId: string,
    public readonly userId: string,
    public readonly status: ParticipantStatus,
    public readonly isRequired: boolean,
    public readonly declineReason: string | null,
    public readonly organizationId: string,
    public readonly interviewTitle: string,
    public readonly participantName: string,
    public readonly participantEmail: string
  ) {}
}

/**
 * Emitted when a required participant declines an interview.
 * This is a subset of ParticipantRespondedEvent but used for specific handling
 * like notifying organizers or triggering replacement selection.
 */
export class RequiredParticipantDeclinedEvent extends ParticipantRespondedEvent {
  constructor(
    interviewId: string,
    participantId: string,
    userId: string,
    declineReason: string | null,
    organizationId: string,
    interviewTitle: string,
    participantName: string,
    participantEmail: string
  ) {
    super(
      interviewId,
      participantId,
      userId,
      ParticipantStatus.DECLINED,
      true, // isRequired
      declineReason,
      organizationId,
      interviewTitle,
      participantName,
      participantEmail
    )
  }
}
