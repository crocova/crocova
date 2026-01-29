import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { InterviewStatus, ParticipantStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AvailabilityValidationService } from "../../availability/services/availability-validation.service"
import {
  CALENDAR_EVENTS,
  InterviewCancelledForCalendarEvent,
  InterviewRescheduledForCalendarEvent,
  InterviewScheduledForCalendarEvent,
} from "../../calendar/events/calendar.events"
import { EmailService } from "../../email/email.service"
import { InterviewTemplatesService } from "../../interview-templates/services/interview-templates.service"
import { InterviewerPoolsService } from "../../interviewer-pools/services/interviewer-pools.service"
import { JourneyStepCallbackReceivedEvent } from "../../journeys/execution/events/journey-execution.events"
import {
  InterviewCancelledForRemindersEvent,
  InterviewRescheduledForRemindersEvent,
  InterviewScheduledForRemindersEvent,
  REMINDER_EVENTS,
} from "../../reminders/events/reminder.events"
import {
  CreateInterviewDto,
  RescheduleInterviewDto,
  ScheduleInterviewDto,
} from "../dto/create-interview.dto"
import { ScheduledInterviewDto, ScheduledInterviewWithParticipantsDto } from "../dto/interview.dto"
import {
  InterviewForResponseDto,
  ParticipantResponseResultDto,
  RespondToInterviewDto,
} from "../dto/participant-response.dto"
import {
  PARTICIPANT_EVENTS,
  ParticipantRespondedEvent,
  RequiredParticipantDeclinedEvent,
} from "../events/participant.events"
import { SchedulingRepository } from "../repositories/scheduling.repository"

@Injectable()
export class SchedulingService {
  constructor(
    @Inject(getLoggerToken(SchedulingService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly schedulingRepository: SchedulingRepository,
    private readonly poolsService: InterviewerPoolsService,
    private readonly interviewTemplatesService: InterviewTemplatesService,
    private readonly availabilityValidationService: AvailabilityValidationService,
    private readonly emailService: EmailService
  ) {}

  async create(
    organizationId: string,
    data: CreateInterviewDto
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    // Create the interview with template config if provided
    const interview = await this.schedulingRepository.create({
      organizationId,
      title: data.title,
      description: data.description,
      duration: data.duration,
      format: data.format,
      candidateEmail: data.candidateEmail,
      candidateName: data.candidateName,
      journeyExecutionId: data.journeyExecutionId,
      maxReschedules: data.maxReschedules,
      templateId: data.templateId,
      bufferMinutes: data.bufferMinutes,
      schedulingWindowDays: data.schedulingWindowDays,
      rescheduleDeadlineHours: data.rescheduleDeadlineHours,
    })

    // Add participants
    if (data.poolId) {
      // Select interviewer from pool
      const selectedInterviewer = await this.poolsService.selectNextInterviewer(data.poolId)
      if (selectedInterviewer) {
        await this.schedulingRepository.addParticipant({
          interviewId: interview.id,
          userId: selectedInterviewer.userId,
          isRequired: true,
        })
        this.logger.log("Interviewer selected from pool", {
          interviewId: interview.id,
          poolId: data.poolId,
          userId: selectedInterviewer.userId,
        })
      } else {
        this.logger.warn("No available interviewer in pool", {
          interviewId: interview.id,
          poolId: data.poolId,
        })
      }
    }

    // Add manually specified participants
    if (data.participants && data.participants.length > 0) {
      for (const participant of data.participants) {
        await this.schedulingRepository.addParticipant({
          interviewId: interview.id,
          userId: participant.userId,
          isRequired: participant.isRequired ?? true,
        })
      }
    }

    this.logger.log("Interview created", {
      interviewId: interview.id,
      organizationId,
      candidateEmail: data.candidateEmail,
    })

    // Return full interview with participants
    const fullInterview = await this.schedulingRepository.findById(interview.id)
    if (!fullInterview) {
      throw new Error("Failed to retrieve created interview")
    }

    return fullInterview
  }

  async findAll(
    organizationId: string,
    filters?: {
      status?: InterviewStatus
      fromDate?: Date
      toDate?: Date
    }
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    return this.schedulingRepository.findAllByOrganization(organizationId, filters)
  }

  async findById(interviewId: string): Promise<ScheduledInterviewWithParticipantsDto> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }
    return interview
  }

  async findByIdForOrganization(
    interviewId: string,
    organizationId: string
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    const interview = await this.findById(interviewId)
    if (interview.organizationId !== organizationId) {
      throw new NotFoundException("Interview not found")
    }
    return interview
  }

  async validateInterviewBelongsToOrganization(
    interviewId: string,
    organizationId: string
  ): Promise<void> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview || interview.organizationId !== organizationId) {
      throw new NotFoundException("Interview not found")
    }
  }

  async findByBookingToken(token: string): Promise<ScheduledInterviewWithParticipantsDto> {
    const interview = await this.schedulingRepository.findByBookingToken(token)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }
    return interview
  }

  async schedule(interviewId: string, data: ScheduleInterviewDto): Promise<ScheduledInterviewDto> {
    // First fetch interview for event data (needed for notifications/calendar)
    // The actual status validation and conflict check happens in the repository transaction
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    // Validate all participants' availability before scheduling
    const scheduledAt = new Date(data.scheduledAt)
    const endTime = new Date(scheduledAt.getTime() + interview.duration * 60 * 1000)

    // Get all participant user IDs
    const participantUserIds = interview.participants.map((p) => p.userId)

    if (participantUserIds.length > 0) {
      this.logger.debug("Validating availability for participants", {
        interviewId,
        participantCount: participantUserIds.length,
        scheduledAt: data.scheduledAt,
        endTime,
      })

      const availabilityResult =
        await this.availabilityValidationService.validateMultipleInterviewers(
          participantUserIds,
          scheduledAt,
          endTime,
          data.timezone || "UTC"
        )

      if (!availabilityResult.available) {
        // Get the unavailable participant's name for a better error message
        const unavailableParticipant = interview.participants.find(
          (p) => p.userId === availabilityResult.unavailableUserId
        )
        const participantName = unavailableParticipant?.user?.name || "An interviewer"

        this.logger.warn("Availability validation failed for participant", {
          interviewId,
          unavailableUserId: availabilityResult.unavailableUserId,
          reason: availabilityResult.reason,
          details: availabilityResult.details,
        })

        throw new ConflictException(
          `${participantName} is not available at the requested time: ${availabilityResult.reason}`
        )
      }
    }

    // Schedule with conflict detection (uses serializable transaction)
    // This will throw ConflictException if:
    // - Interview status is not PENDING_SCHEDULING or RESCHEDULED
    // - Any participant has a conflicting interview at the requested time
    const scheduled = await this.schedulingRepository.schedule(interviewId, {
      scheduledAt,
      timezone: data.timezone,
      meetingLink: data.meetingLink,
    })

    this.logger.log("Interview scheduled", {
      interviewId,
      scheduledAt: data.scheduledAt,
    })

    // Load template reminders if interview has a template
    let customReminders: { hoursBefore: number }[] | undefined
    if (interview.templateId) {
      try {
        const template = await this.interviewTemplatesService.findById(
          interview.templateId,
          interview.organizationId
        )
        if (template?.reminders && template.reminders.length > 0) {
          customReminders = template.reminders
          this.logger.log("Using template reminders for interview", {
            interviewId,
            templateId: interview.templateId,
            reminderCount: customReminders.length,
          })
        }
      } catch (error) {
        this.logger.warn("Failed to load template for reminders, using defaults", {
          interviewId,
          templateId: interview.templateId,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }

    // Emit event for reminder scheduling
    const participantEmails = interview.participants
      .map((p) => p.user?.email)
      .filter(Boolean) as string[]
    this.eventEmitter.emit(
      REMINDER_EVENTS.INTERVIEW_SCHEDULED,
      new InterviewScheduledForRemindersEvent(
        interviewId,
        new Date(data.scheduledAt),
        interview.candidateEmail,
        interview.candidateName,
        participantEmails,
        interview.organizationId,
        customReminders
      )
    )

    // Emit journey callback if this interview is linked to a journey execution
    // This triggers the step callback listener to update the journey step
    if (interview.journeyExecutionId) {
      this.logger.log("Emitting journey callback for interview booking", {
        interviewId,
        journeyExecutionId: interview.journeyExecutionId,
        bookingToken: interview.bookingToken,
      })

      this.eventEmitter.emit(
        JourneyStepCallbackReceivedEvent.eventName,
        new JourneyStepCallbackReceivedEvent(
          interview.bookingToken, // callbackId - matches what executor stored
          "INTERVIEW_BOOKED",
          {
            interviewId,
            scheduledAt: data.scheduledAt,
            timezone: data.timezone,
            meetingLink: data.meetingLink,
            candidateEmail: interview.candidateEmail,
            candidateName: interview.candidateName,
            interviewers: interview.participants.map((p) => ({
              name: p.user?.name,
              email: p.user?.email,
            })),
          }
        )
      )
    }

    // Emit event for calendar event creation
    // Filter out participants without valid email addresses to prevent API errors
    const participantsWithEmail = interview.participants
      .filter((p) => p.user?.email)
      .map((p) => ({
        id: p.id,
        userId: p.userId,
        email: p.user!.email,
        name: p.user?.name || p.user!.email,
        calendarEventId: p.calendarEventId,
      }))

    this.eventEmitter.emit(
      CALENDAR_EVENTS.INTERVIEW_SCHEDULED,
      new InterviewScheduledForCalendarEvent(
        interviewId,
        interview.title,
        interview.description,
        new Date(data.scheduledAt),
        interview.duration,
        data.timezone,
        data.meetingLink || null,
        interview.candidateEmail,
        interview.candidateName,
        participantsWithEmail,
        interview.organizationId,
        interview.bookingToken
      )
    )

    // Send confirmation email to candidate (fire and forget - don't block the response)
    this.sendBookingConfirmationEmail(interviewId).catch((error) => {
      this.logger.error("Failed to send booking confirmation email", {
        interviewId,
        error: error instanceof Error ? error.message : String(error),
      })
    })

    return scheduled
  }

  async scheduleByToken(token: string, data: ScheduleInterviewDto): Promise<ScheduledInterviewDto> {
    const interview = await this.findByBookingToken(token)

    // Route based on interview status
    if (interview.status === InterviewStatus.PENDING_SCHEDULING) {
      // Initial booking
      return this.schedule(interview.id, data)
    } else if (
      interview.status === InterviewStatus.SCHEDULED ||
      interview.status === InterviewStatus.RESCHEDULED
    ) {
      // Already scheduled - this is a reschedule via public booking page
      return this.reschedule(interview.id, {
        scheduledAt: data.scheduledAt,
      })
    } else {
      // Invalid status for booking (CANCELLED, COMPLETED, NO_SHOW)
      throw new BadRequestException(`Cannot modify interview with status ${interview.status}`)
    }
  }

  async reschedule(
    interviewId: string,
    data: RescheduleInterviewDto
  ): Promise<ScheduledInterviewDto> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new BadRequestException(`Cannot reschedule interview with status ${interview.status}`)
    }

    if (interview.rescheduleCount >= interview.maxReschedules) {
      throw new BadRequestException(
        `Maximum reschedule limit (${interview.maxReschedules}) reached`
      )
    }

    // Validate scheduledAt exists before rescheduling
    if (!interview.scheduledAt) {
      throw new BadRequestException(`Interview ${interviewId} does not have a scheduled time`)
    }

    // Check reschedule deadline if configured (from template)
    if (interview.rescheduleDeadlineHours) {
      const deadline = new Date(
        interview.scheduledAt.getTime() - interview.rescheduleDeadlineHours * 60 * 60 * 1000
      )
      if (new Date() > deadline) {
        throw new BadRequestException(
          `Reschedule deadline has passed (${interview.rescheduleDeadlineHours} hours before the interview)`
        )
      }
    }

    const oldScheduledAt = interview.scheduledAt
    const rescheduled = await this.schedulingRepository.reschedule(interviewId, {
      scheduledAt: new Date(data.scheduledAt),
    })

    this.logger.log("Interview rescheduled", {
      interviewId,
      newScheduledAt: data.scheduledAt,
      rescheduleCount: interview.rescheduleCount + 1,
    })

    // Emit event for reminder updates
    this.eventEmitter.emit(
      REMINDER_EVENTS.INTERVIEW_RESCHEDULED,
      new InterviewRescheduledForRemindersEvent(
        interviewId,
        new Date(data.scheduledAt),
        oldScheduledAt
      )
    )

    // Emit event for calendar event updates
    // Filter out participants without valid email addresses
    const rescheduledParticipantsWithEmail = interview.participants
      .filter((p) => p.user?.email)
      .map((p) => ({
        id: p.id,
        userId: p.userId,
        email: p.user!.email,
        name: p.user?.name || p.user!.email,
        calendarEventId: p.calendarEventId,
      }))

    this.eventEmitter.emit(
      CALENDAR_EVENTS.INTERVIEW_RESCHEDULED,
      new InterviewRescheduledForCalendarEvent(
        interviewId,
        interview.title,
        interview.description,
        new Date(data.scheduledAt),
        oldScheduledAt,
        interview.duration,
        interview.timezone || "UTC",
        interview.meetingLink,
        interview.candidateEmail,
        interview.candidateName,
        rescheduledParticipantsWithEmail,
        interview.organizationId,
        interview.bookingToken
      )
    )

    return rescheduled
  }

  async cancel(interviewId: string): Promise<{ success: boolean }> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    if (
      interview.status === InterviewStatus.COMPLETED ||
      interview.status === InterviewStatus.CANCELLED
    ) {
      throw new BadRequestException(`Cannot cancel interview with status ${interview.status}`)
    }

    await this.schedulingRepository.cancel(interviewId)

    this.logger.log("Interview cancelled", { interviewId })

    // Emit event for reminder cancellation
    this.eventEmitter.emit(
      REMINDER_EVENTS.INTERVIEW_CANCELLED,
      new InterviewCancelledForRemindersEvent(interviewId)
    )

    // Emit event for calendar event deletion
    // Filter out participants without valid email addresses
    const cancelledParticipantsWithEmail = interview.participants
      .filter((p) => p.user?.email)
      .map((p) => ({
        id: p.id,
        userId: p.userId,
        email: p.user!.email,
        name: p.user?.name || p.user!.email,
        calendarEventId: p.calendarEventId,
      }))

    this.eventEmitter.emit(
      CALENDAR_EVENTS.INTERVIEW_CANCELLED,
      new InterviewCancelledForCalendarEvent(
        interviewId,
        cancelledParticipantsWithEmail,
        interview.organizationId
      )
    )

    return { success: true }
  }

  async complete(interviewId: string): Promise<{ success: boolean }> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new BadRequestException(`Cannot complete interview with status ${interview.status}`)
    }

    await this.schedulingRepository.complete(interviewId)

    this.logger.log("Interview completed", { interviewId })

    return { success: true }
  }

  async markNoShow(interviewId: string): Promise<{ success: boolean }> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new BadRequestException(
        `Cannot mark as no-show for interview with status ${interview.status}`
      )
    }

    await this.schedulingRepository.markNoShow(interviewId)

    this.logger.log("Interview marked as no-show", { interviewId })

    return { success: true }
  }

  async delete(interviewId: string): Promise<{ success: boolean }> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    await this.schedulingRepository.softDelete(interviewId)

    this.logger.log("Interview deleted", { interviewId })

    return { success: true }
  }

  async getUpcomingForUser(
    userId: string,
    organizationId: string,
    limit: number = 10
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    return this.schedulingRepository.getUpcomingInterviewsForUser(userId, organizationId, limit)
  }

  async getBookingUrl(interviewId: string, baseUrl: string): Promise<string> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    return `${baseUrl}/book/${interview.bookingToken}`
  }

  async markBookingLinkSent(interviewId: string): Promise<void> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }
    await this.schedulingRepository.markBookingLinkSent(interviewId)
    this.logger.log("Booking link marked as sent", { interviewId })
  }

  /**
   * Get interview details for the response page (by response token)
   */
  async getInterviewByResponseToken(token: string): Promise<InterviewForResponseDto> {
    const participant = await this.schedulingRepository.findParticipantByResponseToken(token)

    if (!participant) {
      throw new NotFoundException("Invalid or expired response token")
    }

    const interview = participant.interview

    // Build other participants list (excluding current participant)
    const otherParticipants = interview.participants
      .filter((p) => p.userId !== participant.userId)
      .map((p) => ({
        name: p.user.name || "Unknown",
        status: p.status,
      }))

    return {
      id: interview.id,
      title: interview.title,
      description: interview.description,
      duration: interview.duration,
      format: interview.format,
      status: interview.status,
      scheduledAt: interview.scheduledAt,
      timezone: interview.timezone,
      meetingLink: interview.meetingLink,
      candidateName: interview.candidateName,
      otherParticipants,
      currentParticipant: {
        userId: participant.userId,
        name: participant.user.name || "Unknown",
        email: participant.user.email,
        status: participant.status,
        isRequired: participant.isRequired,
        declineReason: participant.declineReason,
      },
    }
  }

  /**
   * Submit a response to an interview invitation (by response token)
   */
  async respondToInterview(
    token: string,
    data: RespondToInterviewDto
  ): Promise<ParticipantResponseResultDto> {
    const participant = await this.schedulingRepository.findParticipantByResponseToken(token)

    if (!participant) {
      throw new NotFoundException("Invalid or expired response token")
    }

    const interview = participant.interview

    // Validate interview status - can only respond to scheduled/pending interviews
    if (
      interview.status === InterviewStatus.CANCELLED ||
      interview.status === InterviewStatus.COMPLETED ||
      interview.status === InterviewStatus.NO_SHOW
    ) {
      throw new BadRequestException(`Cannot respond to interview with status ${interview.status}`)
    }

    // Validate status transition - can't set to PENDING
    if (data.status === ParticipantStatus.PENDING) {
      throw new BadRequestException("Cannot set status back to PENDING")
    }

    // Update participant status
    await this.schedulingRepository.updateParticipantStatus(
      interview.id,
      participant.userId,
      data.status,
      data.status === ParticipantStatus.DECLINED ? data.declineReason : undefined
    )

    this.logger.log("Participant responded to interview", {
      interviewId: interview.id,
      userId: participant.userId,
      status: data.status,
      isRequired: participant.isRequired,
    })

    // Emit event for participant response
    this.eventEmitter.emit(
      PARTICIPANT_EVENTS.RESPONDED,
      new ParticipantRespondedEvent(
        interview.id,
        participant.id,
        participant.userId,
        data.status,
        participant.isRequired,
        data.status === ParticipantStatus.DECLINED ? data.declineReason || null : null,
        interview.organizationId,
        interview.title,
        participant.user?.name || "Unknown",
        participant.user?.email || ""
      )
    )

    // If required participant declined, emit special event
    if (participant.isRequired && data.status === ParticipantStatus.DECLINED) {
      this.eventEmitter.emit(
        PARTICIPANT_EVENTS.REQUIRED_DECLINED,
        new RequiredParticipantDeclinedEvent(
          interview.id,
          participant.id,
          participant.userId,
          data.declineReason || null,
          interview.organizationId,
          interview.title,
          participant.user.name || "Unknown",
          participant.user.email
        )
      )
    }

    return {
      success: true,
      interview: {
        id: interview.id,
        title: interview.title,
        scheduledAt: interview.scheduledAt,
        duration: interview.duration,
      },
      participant: {
        status: data.status,
        isRequired: participant.isRequired,
      },
    }
  }

  /**
   * Submit a response to an interview invitation (authenticated - for dashboard)
   */
  async respondToInterviewAuthenticated(
    interviewId: string,
    userId: string,
    data: RespondToInterviewDto
  ): Promise<ParticipantResponseResultDto> {
    const interview = await this.schedulingRepository.findById(interviewId)

    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    // Find the participant
    const participant = interview.participants.find((p) => p.userId === userId)
    if (!participant) {
      throw new NotFoundException("You are not a participant of this interview")
    }

    // Validate interview status
    if (
      interview.status === InterviewStatus.CANCELLED ||
      interview.status === InterviewStatus.COMPLETED ||
      interview.status === InterviewStatus.NO_SHOW
    ) {
      throw new BadRequestException(`Cannot respond to interview with status ${interview.status}`)
    }

    // Validate status transition
    if (data.status === ParticipantStatus.PENDING) {
      throw new BadRequestException("Cannot set status back to PENDING")
    }

    // Update participant status
    await this.schedulingRepository.updateParticipantStatus(
      interviewId,
      userId,
      data.status,
      data.status === ParticipantStatus.DECLINED ? data.declineReason : undefined
    )

    this.logger.log("Participant responded to interview (authenticated)", {
      interviewId,
      userId,
      status: data.status,
      isRequired: participant.isRequired,
    })

    // Emit event for participant response
    this.eventEmitter.emit(
      PARTICIPANT_EVENTS.RESPONDED,
      new ParticipantRespondedEvent(
        interviewId,
        participant.id,
        userId,
        data.status,
        participant.isRequired,
        data.status === ParticipantStatus.DECLINED ? data.declineReason || null : null,
        interview.organizationId,
        interview.title,
        participant.user?.name || "Unknown",
        participant.user?.email || ""
      )
    )

    // If required participant declined, emit special event
    if (participant.isRequired && data.status === ParticipantStatus.DECLINED) {
      this.eventEmitter.emit(
        PARTICIPANT_EVENTS.REQUIRED_DECLINED,
        new RequiredParticipantDeclinedEvent(
          interviewId,
          participant.id,
          userId,
          data.declineReason || null,
          interview.organizationId,
          interview.title,
          participant.user?.name || "Unknown",
          participant.user?.email || ""
        )
      )
    }

    return {
      success: true,
      interview: {
        id: interview.id,
        title: interview.title,
        scheduledAt: interview.scheduledAt,
        duration: interview.duration,
      },
      participant: {
        status: data.status,
        isRequired: participant.isRequired,
      },
    }
  }

  /**
   * Send booking link email to candidate
   */
  // eslint-disable-next-line crocova/no-unused-service-methods -- Public API for journey executors
  async sendBookingLinkEmail(interviewId: string): Promise<{ success: boolean }> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    if (interview.status !== InterviewStatus.PENDING_SCHEDULING) {
      throw new BadRequestException(
        `Cannot send booking link for interview with status ${interview.status}`
      )
    }

    const frontendUrl = this.configService.get<string>("FRONTEND_URL") || "http://localhost:3003"
    const bookingUrl = `${frontendUrl}/book/${interview.bookingToken}`

    await this.emailService.sendBookingLink({
      to: interview.candidateEmail,
      candidateName: interview.candidateName,
      interviewTitle: interview.title,
      organizationName: interview.organizationName || "our team",
      bookingUrl,
      schedulingWindowDays: interview.schedulingWindowDays ?? undefined,
    })

    await this.schedulingRepository.markBookingLinkSent(interviewId)

    this.logger.log("Booking link email sent", {
      interviewId,
      candidateEmail: interview.candidateEmail,
      bookingUrl,
    })

    return { success: true }
  }

  /**
   * Send booking confirmation email to candidate after scheduling
   */
  async sendBookingConfirmationEmail(interviewId: string): Promise<void> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      this.logger.warn("Interview not found for confirmation email", { interviewId })
      return
    }

    if (!interview.scheduledAt) {
      this.logger.warn("Interview not yet scheduled, skipping confirmation email", { interviewId })
      return
    }

    const interviewerNames = interview.participants
      .filter((p) => p.user)
      .map((p) => p.user?.name || p.user?.email || "Interviewer")

    await this.emailService.sendBookingConfirmation({
      to: interview.candidateEmail,
      candidateName: interview.candidateName,
      interviewTitle: interview.title,
      organizationName: interview.organizationName || "our team",
      scheduledAt: interview.scheduledAt,
      meetingLink: interview.meetingLink,
      interviewers: interviewerNames,
    })

    this.logger.log("Booking confirmation email sent", {
      interviewId,
      candidateEmail: interview.candidateEmail,
      scheduledAt: interview.scheduledAt,
    })
  }
}
