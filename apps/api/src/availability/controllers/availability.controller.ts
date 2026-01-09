import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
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
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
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
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId")
export class AvailabilityController {
  constructor(
    private readonly availabilityService: AvailabilityService,
    private readonly slotGenerationService: SlotGenerationService,
    private readonly organizationsService: OrganizationsService
  ) {}

  // ==================== Available Slots Endpoints ====================

  // eslint-disable-next-line crocova/no-unused-endpoints -- New endpoint for scheduler feature
  @Get("available-slots")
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
    @Query() query: GetAvailableSlotsQueryDto,
    @Request() req: { user: UserDto }
  ): Promise<AvailableSlotDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.slotGenerationService.getAvailableSlots(organizationId, query)
  }

  // ==================== Member Availability Endpoints ====================

  @Get("interviewer-pools/:poolId/members/:memberId/availability")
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
    @Param("memberId") memberId: string,
    @Request() req: { user: UserDto }
  ): Promise<MemberAvailabilityDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.availabilityService.getMemberAvailability(organizationId, poolId, memberId)
  }

  @Put("interviewer-pools/:poolId/members/:memberId/availability")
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
    @Body() data: CreateAvailabilityDto,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerAvailabilityDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.availabilityService.setMemberAvailability(organizationId, poolId, memberId, data)
  }

  // ==================== Blocked Time Endpoints ====================

  // eslint-disable-next-line crocova/no-unused-endpoints -- New endpoint for scheduler feature
  @Get("interviewer-pools/:poolId/members/:memberId/blocked-times")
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
    @Param("memberId") memberId: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerBlockedTimeDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.availabilityService.getBlockedTimes(organizationId, poolId, memberId)
  }

  @Post("interviewer-pools/:poolId/members/:memberId/blocked-times")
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
    @Body() data: CreateBlockedTimeDto,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerBlockedTimeDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.availabilityService.addBlockedTime(organizationId, poolId, memberId, data)
  }

  @Delete("interviewer-pools/:poolId/members/:memberId/blocked-times/:blockedTimeId")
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
    @Param("blockedTimeId") blockedTimeId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.availabilityService.removeBlockedTime(
      organizationId,
      poolId,
      memberId,
      blockedTimeId
    )
  }
}
