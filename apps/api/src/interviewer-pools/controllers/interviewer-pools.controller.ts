import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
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
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { ScheduledInterviewWithParticipantsDto } from "../../scheduling/dto/interview.dto"
import { UserDto } from "../../users/dtos/user.dto"
import { AddPoolMemberDto, AddPoolMembersDto } from "../dto/add-members.dto"
import { CreateInterviewerPoolDto } from "../dto/create-pool.dto"
import {
  InterviewerPoolDto,
  InterviewerPoolMemberDto,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithDetailsDto,
  InterviewerPoolWithMembersDto,
} from "../dto/pool.dto"
import { UpdatePoolMemberDto } from "../dto/update-member.dto"
import { UpdateInterviewerPoolDto } from "../dto/update-pool.dto"
import { InterviewerPoolsService } from "../services/interviewer-pools.service"

@ApiTags("interviewer-pools")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/interviewer-pools")
export class InterviewerPoolsController {
  constructor(
    private readonly poolsService: InterviewerPoolsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new interviewer pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 201, description: "Pool created successfully", type: InterviewerPoolDto })
  @ApiResponse({ status: 400, description: "Pool name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateInterviewerPoolDto
  ): Promise<InterviewerPoolDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all interviewer pools in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of pools",
    type: [InterviewerPoolWithDetailsDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerPoolWithDetailsDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.poolsService.findAll(organizationId)
  }

  @Get(":poolId")
  @ApiOperation({ summary: "Get interviewer pool by ID" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiResponse({ status: 200, description: "Pool details", type: InterviewerPoolWithMembersDto })
  @ApiResponse({ status: 404, description: "Pool not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerPoolWithMembersDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.poolsService.findById(poolId)
  }

  @Get(":poolId/interviews")
  @ApiOperation({ summary: "Get scheduled interviews for pool members" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiQuery({ name: "from", required: false, description: "Start date (ISO string)" })
  @ApiQuery({ name: "to", required: false, description: "End date (ISO string)" })
  @ApiResponse({
    status: 200,
    description: "List of scheduled interviews for pool members",
    type: [ScheduledInterviewWithParticipantsDto],
  })
  @ApiResponse({ status: 404, description: "Pool not found" })
  async getPoolInterviews(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto },
    @Query("from") from?: string,
    @Query("to") to?: string
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    const fromDate = from ? new Date(from) : undefined
    const toDate = to ? new Date(to) : undefined

    return this.poolsService.getPoolInterviews(organizationId, poolId, fromDate, toDate)
  }

  @Patch(":poolId")
  @ApiOperation({ summary: "Update interviewer pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiResponse({ status: 200, description: "Pool updated successfully", type: InterviewerPoolDto })
  @ApiResponse({ status: 404, description: "Pool not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateInterviewerPoolDto
  ): Promise<InterviewerPoolDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.update(poolId, updateDto)
  }

  @Delete(":poolId")
  @ApiOperation({ summary: "Delete interviewer pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiResponse({
    status: 200,
    description: "Pool deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 404, description: "Pool not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.delete(poolId)
  }

  // Member management endpoints
  @Post(":poolId/members")
  @ApiOperation({ summary: "Add members to interviewer pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiResponse({ status: 201, description: "Members added", type: Object })
  async addMembers(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto },
    @Body() addMembersDto: AddPoolMembersDto
  ): Promise<{ added: number; skipped: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.addMembers(poolId, addMembersDto.members)
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for future single-member add UI
  @Post(":poolId/members/single")
  @ApiOperation({ summary: "Add a single member to interviewer pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiResponse({
    status: 201,
    description: "Member added",
    type: InterviewerPoolMemberDto,
  })
  async addMember(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto },
    @Body() addMemberDto: AddPoolMemberDto
  ): Promise<InterviewerPoolMemberDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.addMember(poolId, addMemberDto)
  }

  @Patch(":poolId/members/:memberId")
  @ApiOperation({ summary: "Update pool member settings" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "memberId", description: "Member ID" })
  @ApiResponse({
    status: 200,
    description: "Member updated",
    type: InterviewerPoolMemberDto,
  })
  async updateMember(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("memberId") memberId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdatePoolMemberDto
  ): Promise<InterviewerPoolMemberDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.updateMember(poolId, memberId, updateDto)
  }

  @Delete(":poolId/members/:userId")
  @ApiOperation({ summary: "Remove member from pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "userId", description: "User ID to remove" })
  @ApiResponse({
    status: 200,
    description: "Member removed",
    type: SuccessResponseDto,
  })
  async removeMember(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.poolsService.removeMember(poolId, userId)
  }

  // Selection endpoints - used during interview scheduling
  // eslint-disable-next-line crocova/no-unused-endpoints -- Used when scheduling is implemented
  @Post(":poolId/select")
  @ApiOperation({ summary: "Select next interviewer from pool based on selection mode" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiResponse({
    status: 200,
    description: "Selected interviewer",
    type: InterviewerPoolMemberWithUserDto,
  })
  async selectNextInterviewer(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerPoolMemberWithUserDto | null> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.poolsService.selectNextInterviewer(poolId)
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Used when scheduling is implemented
  @Post(":poolId/select/:userId")
  @ApiOperation({ summary: "Select specific interviewer from pool" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "poolId", description: "Pool ID" })
  @ApiParam({ name: "userId", description: "User ID to select" })
  @ApiResponse({
    status: 200,
    description: "Selected interviewer",
    type: InterviewerPoolMemberWithUserDto,
  })
  async selectSpecificInterviewer(
    @Param("organizationId") organizationId: string,
    @Param("poolId") poolId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewerPoolMemberWithUserDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.poolsService.selectSpecificInterviewer(poolId, userId)
  }
}
