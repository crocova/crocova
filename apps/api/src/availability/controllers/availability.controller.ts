import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import {
  AvailableSlotDto,
  InterviewerAvailabilityDto,
  InterviewerBlockedTimeDto,
  MemberAvailabilityDto,
} from "../dto/availability.dto"
import { CreateAvailabilityDto } from "../dto/create-availability.dto"
import { CreateBlockedTimeDto } from "../dto/create-blocked-time.dto"
import { GetAvailableSlotsQueryDto } from "../dto/get-available-slots.dto"
import { AvailabilityService } from "../services/availability.service"
import { SlotGenerationService } from "../services/slot-generation.service"

@ApiTags("availability")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId")
export class AvailabilityController {
  constructor(
    private readonly availabilityService: AvailabilityService,
    private readonly slotGenerationService: SlotGenerationService
  ) {}

  // ==================== Available Slots Endpoints ====================

  // eslint-disable-next-line crocova/no-unused-endpoints -- New endpoint for scheduler feature
  @Get("available-slots")
  @CheckPermission("read", "ScheduledInterview")
  @ApiOperation({ summary: "Get available interview slots for scheduling" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "poolId", description: "Pool ID to get slots from" })
  @ApiQuery({ name: "startDate", description: "Start date (ISO 8601)" })
  @ApiQuery({ name: "endDate", description: "End date (ISO 8601)" })
  @ApiQuery({ name: "duration", description: "Interview duration in minutes", type: Number })
  @ApiQuery({ name: "timezone", description: "Timezone for results", required: false })
  @ApiResponse({
    status: 200,
    description: "List of available slots",
    type: [AvailableSlotDto],
  })
  async getAvailableSlots(
    @Param("organizationId") organizationId: string,
    @Query() query: GetAvailableSlotsQueryDto
  ): Promise<AvailableSlotDto[]> {
    return this.slotGenerationService.getAvailableSlots(organizationId, query)
  }

  // ==================== Member Availability Endpoints ====================

  @Get("interviewer-pools/:poolId/members/:memberId/availability")
  @CheckPermission("read", "ScheduledInterview")
  @ApiOperation({ summary: "Get member availability and blocked times" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "memberId", description: "Member ID" })
  @ApiResponse({
    status: 200,
    description: "Member availability details",
    type: MemberAvailabilityDto,
  })
  @ApiResponse({ status: 404, description: "Pool or member not found" })
  async getMemberAvailability(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("memberId") memberId: string
  ): Promise<MemberAvailabilityDto> {
    return this.availabilityService.getMemberAvailability(organizationId, poolId, memberId)
  }

  @Put("interviewer-pools/:poolId/members/:memberId/availability")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Set member availability windows" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "memberId", description: "Member ID" })
  @ApiResponse({
    status: 200,
    description: "Availability updated",
    type: [InterviewerAvailabilityDto],
  })
  @ApiResponse({ status: 404, description: "Pool or member not found" })
  async setMemberAvailability(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("memberId") memberId: string,
    @Body() data: CreateAvailabilityDto
  ): Promise<InterviewerAvailabilityDto[]> {
    return this.availabilityService.setMemberAvailability(organizationId, poolId, memberId, data)
  }

  // ==================== Blocked Time Endpoints ====================

  // eslint-disable-next-line crocova/no-unused-endpoints -- New endpoint for scheduler feature
  @Get("interviewer-pools/:poolId/members/:memberId/blocked-times")
  @CheckPermission("read", "ScheduledInterview")
  @ApiOperation({ summary: "Get member blocked times" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "memberId", description: "Member ID" })
  @ApiResponse({
    status: 200,
    description: "List of blocked times",
    type: [InterviewerBlockedTimeDto],
  })
  async getBlockedTimes(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("memberId") memberId: string
  ): Promise<InterviewerBlockedTimeDto[]> {
    return this.availabilityService.getBlockedTimes(organizationId, poolId, memberId)
  }

  @Post("interviewer-pools/:poolId/members/:memberId/blocked-times")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Add blocked time for member" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "memberId", description: "Member ID" })
  @ApiResponse({
    status: 201,
    description: "Blocked time created",
    type: InterviewerBlockedTimeDto,
  })
  @ApiResponse({ status: 404, description: "Pool or member not found" })
  async addBlockedTime(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("memberId") memberId: string,
    @Body() data: CreateBlockedTimeDto
  ): Promise<InterviewerBlockedTimeDto> {
    return this.availabilityService.addBlockedTime(organizationId, poolId, memberId, data)
  }

  @Delete("interviewer-pools/:poolId/members/:memberId/blocked-times/:blockedTimeId")
  @CheckPermission("manage", "ScheduledInterview")
  @ApiOperation({ summary: "Remove blocked time" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "memberId", description: "Member ID" })
  @ApiParam({ name: "blockedTimeId", description: "Blocked time ID" })
  @ApiResponse({
    status: 200,
    description: "Blocked time removed",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 404, description: "Blocked time not found" })
  async removeBlockedTime(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("memberId") memberId: string,
    @Param("blockedTimeId") blockedTimeId: string
  ): Promise<{ success: boolean }> {
    return this.availabilityService.removeBlockedTime(
      organizationId,
      poolId,
      memberId,
      blockedTimeId
    )
  }
}
