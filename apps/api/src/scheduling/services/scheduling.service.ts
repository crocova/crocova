import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"
import { InterviewStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { InterviewerPoolsService } from "../../interviewer-pools/services/interviewer-pools.service"
import {
  CreateInterviewDto,
  RescheduleInterviewDto,
  ScheduleInterviewDto,
} from "../dto/create-interview.dto"
import { ScheduledInterviewDto, ScheduledInterviewWithParticipantsDto } from "../dto/interview.dto"
import { SchedulingRepository } from "../repositories/scheduling.repository"

@Injectable()
export class SchedulingService {
  constructor(
    @Inject(getLoggerToken(SchedulingService.name))
    private readonly logger: CrocovaLogger,
    private readonly schedulingRepository: SchedulingRepository,
    private readonly poolsService: InterviewerPoolsService
  ) {}

  async create(
    organizationId: string,
    data: CreateInterviewDto
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    // Create the interview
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

  async findByBookingToken(token: string): Promise<ScheduledInterviewWithParticipantsDto> {
    const interview = await this.schedulingRepository.findByBookingToken(token)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }
    return interview
  }

  async schedule(interviewId: string, data: ScheduleInterviewDto): Promise<ScheduledInterviewDto> {
    const interview = await this.schedulingRepository.findById(interviewId)
    if (!interview) {
      throw new NotFoundException("Interview not found")
    }

    if (
      interview.status !== InterviewStatus.PENDING_SCHEDULING &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new BadRequestException(`Cannot schedule interview with status ${interview.status}`)
    }

    const scheduled = await this.schedulingRepository.schedule(interviewId, {
      scheduledAt: new Date(data.scheduledAt),
      timezone: data.timezone,
      meetingLink: data.meetingLink,
    })

    this.logger.log("Interview scheduled", {
      interviewId,
      scheduledAt: data.scheduledAt,
    })

    return scheduled
  }

  async scheduleByToken(token: string, data: ScheduleInterviewDto): Promise<ScheduledInterviewDto> {
    const interview = await this.findByBookingToken(token)
    return this.schedule(interview.id, data)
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

    const rescheduled = await this.schedulingRepository.reschedule(interviewId, {
      scheduledAt: new Date(data.scheduledAt),
    })

    this.logger.log("Interview rescheduled", {
      interviewId,
      newScheduledAt: data.scheduledAt,
      rescheduleCount: interview.rescheduleCount + 1,
    })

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
}
