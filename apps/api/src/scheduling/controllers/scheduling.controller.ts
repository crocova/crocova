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
import { InterviewStatus, OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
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
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/interviews")
export class SchedulingController {
  constructor(
    private readonly schedulingService: SchedulingService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new interview" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Interview created successfully",
    type: ScheduledInterviewWithParticipantsDto,
  })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateInterviewDto
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.schedulingService.create(organizationId, createDto)
  }

  @Get()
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
    @Request() req: { user: UserDto },
    @Query("status") status?: InterviewStatus,
    @Query("fromDate") fromDate?: string,
    @Query("toDate") toDate?: string
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.schedulingService.findAll(organizationId, {
      status,
      fromDate: fromDate ? new Date(fromDate) : undefined,
      toDate: toDate ? new Date(toDate) : undefined,
    })
  }

  @Get("upcoming")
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.schedulingService.getUpcomingForUser(req.user.id, organizationId, limit || 10)
  }

  @Get(":interviewId")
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
    @Param("interviewId") interviewId: string,
    @Request() req: { user: UserDto }
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.schedulingService.findById(interviewId)
  }

  @Post(":interviewId/schedule")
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
    @Request() req: { user: UserDto },
    @Body() scheduleDto: ScheduleInterviewDto
  ): Promise<ScheduledInterviewDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.schedulingService.schedule(interviewId, scheduleDto)
  }

  @Post(":interviewId/reschedule")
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
    @Request() req: { user: UserDto },
    @Body() rescheduleDto: RescheduleInterviewDto
  ): Promise<ScheduledInterviewDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.schedulingService.reschedule(interviewId, rescheduleDto)
  }

  @Post(":interviewId/cancel")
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
    @Param("interviewId") interviewId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.schedulingService.cancel(interviewId)
  }

  @Post(":interviewId/complete")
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
    @Param("interviewId") interviewId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.schedulingService.complete(interviewId)
  }

  @Post(":interviewId/no-show")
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
    @Param("interviewId") interviewId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.schedulingService.markNoShow(interviewId)
  }

  @Delete(":interviewId")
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
    @Param("interviewId") interviewId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.schedulingService.delete(interviewId)
  }
}
