/* eslint-disable crocova/no-unused-endpoints -- Scheduling endpoints for future implementation */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { InterviewStatus } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import {
  CreateInterviewDto,
  RescheduleInterviewDto,
  ScheduleInterviewDto,
} from "../dto/create-interview.dto"
import { ScheduledInterviewDto, ScheduledInterviewWithParticipantsDto } from "../dto/interview.dto"
import { SchedulingService } from "../services/scheduling.service"

@ApiTags("scheduling")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/interviews")
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Post()
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Create a new interview" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Interview created successfully",
    type: ScheduledInterviewWithParticipantsDto,
  })
  async create(
    @Param("organizationId") organizationId: string,
    @Body() createDto: CreateInterviewDto
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    return this.schedulingService.create(organizationId, createDto)
  }

  @Get()
  @CheckPermission("read", "ScheduledInterview")
  @ApiOperation({ summary: "List all interviews" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "status", enum: InterviewStatus, required: false })
  @ApiQuery({ name: "fromDate", type: String, required: false })
  @ApiQuery({ name: "toDate", type: String, required: false })
  @ApiResponse({
    status: 200,
    description: "List of interviews",
    type: [ScheduledInterviewWithParticipantsDto],
  })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Query("status") status?: InterviewStatus,
    @Query("fromDate") fromDate?: string,
    @Query("toDate") toDate?: string
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    return this.schedulingService.findAll(organizationId, {
      status,
      fromDate: fromDate ? new Date(fromDate) : undefined,
      toDate: toDate ? new Date(toDate) : undefined,
    })
  }

  @Get("upcoming")
  @CheckPermission("read", "ScheduledInterview")
  @ApiOperation({ summary: "Get upcoming interviews for current user" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "limit", type: Number, required: false })
  @ApiResponse({
    status: 200,
    description: "List of upcoming interviews",
    type: [ScheduledInterviewWithParticipantsDto],
  })
  async getUpcoming(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query("limit") limit?: number
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    return this.schedulingService.getUpcomingForUser(req.user.id, organizationId, limit || 10)
  }

  @Get(":interviewId")
  @CheckPermission("read", "ScheduledInterview")
  @ApiOperation({ summary: "Get interview by ID" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview details",
    type: ScheduledInterviewWithParticipantsDto,
  })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    return this.schedulingService.findByIdForOrganization(interviewId, organizationId)
  }

  @Post(":interviewId/schedule")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Schedule an interview (set time)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview scheduled",
    type: ScheduledInterviewDto,
  })
  async schedule(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string,
    @Body() scheduleDto: ScheduleInterviewDto
  ): Promise<ScheduledInterviewDto> {
    await this.schedulingService.validateInterviewBelongsToOrganization(interviewId, organizationId)
    return this.schedulingService.schedule(interviewId, scheduleDto)
  }

  @Post(":interviewId/reschedule")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Reschedule an interview" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview rescheduled",
    type: ScheduledInterviewDto,
  })
  async reschedule(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string,
    @Body() rescheduleDto: RescheduleInterviewDto
  ): Promise<ScheduledInterviewDto> {
    await this.schedulingService.validateInterviewBelongsToOrganization(interviewId, organizationId)
    return this.schedulingService.reschedule(interviewId, rescheduleDto)
  }

  @Post(":interviewId/cancel")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Cancel an interview" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview cancelled",
    type: SuccessResponseDto,
  })
  async cancel(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string
  ): Promise<{ success: boolean }> {
    await this.schedulingService.validateInterviewBelongsToOrganization(interviewId, organizationId)
    return this.schedulingService.cancel(interviewId)
  }

  @Post(":interviewId/complete")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Mark interview as completed" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview completed",
    type: SuccessResponseDto,
  })
  async complete(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string
  ): Promise<{ success: boolean }> {
    await this.schedulingService.validateInterviewBelongsToOrganization(interviewId, organizationId)
    return this.schedulingService.complete(interviewId)
  }

  @Post(":interviewId/no-show")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Mark interview as no-show" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview marked as no-show",
    type: SuccessResponseDto,
  })
  async markNoShow(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string
  ): Promise<{ success: boolean }> {
    await this.schedulingService.validateInterviewBelongsToOrganization(interviewId, organizationId)
    return this.schedulingService.markNoShow(interviewId)
  }

  @Delete(":interviewId")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Delete an interview" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "interviewId", description: "Interview ID" })
  @ApiResponse({
    status: 200,
    description: "Interview deleted",
    type: SuccessResponseDto,
  })
  async delete(
    @Param("organizationId") organizationId: string,
    @Param("interviewId") interviewId: string
  ): Promise<{ success: boolean }> {
    await this.schedulingService.validateInterviewBelongsToOrganization(interviewId, organizationId)
    return this.schedulingService.delete(interviewId)
  }
}
