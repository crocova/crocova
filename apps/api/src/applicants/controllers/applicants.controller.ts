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
import { UserDto } from "../../users/dtos/user.dto"
import { ApplicantDto, ApplicantWithApplicationCountDto } from "../dtos/applicant.dto"
import { CreateApplicantDto } from "../dtos/create-applicant.dto"
import { UpdateApplicantDto } from "../dtos/update-applicant.dto"
import { ApplicantsService } from "../services/applicants.service"

@ApiTags("applicants")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/applicants")
export class ApplicantsController {
  constructor(
    private readonly applicantsService: ApplicantsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new applicant" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Applicant created successfully",
    type: ApplicantDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 409, description: "Applicant with email already exists" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateApplicantDto
  ): Promise<ApplicantDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.applicantsService.create(createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all applicants for an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "search", required: false, description: "Search by name or email" })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "offset", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "List of applicants",
    type: [ApplicantWithApplicationCountDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query("search") search?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ): Promise<{ data: ApplicantWithApplicationCountDto[]; total: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicantsService.findByOrganization(organizationId, {
      search,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    })
  }

  @Get(":applicantId")
  @ApiOperation({ summary: "Get applicant details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicantId", description: "Applicant ID" })
  @ApiResponse({ status: 200, description: "Applicant details", type: ApplicantDto })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Applicant not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("applicantId") applicantId: string,
    @Request() req: { user: UserDto }
  ): Promise<ApplicantDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicantsService.findById(applicantId, organizationId)
  }

  @Patch(":applicantId")
  @ApiOperation({ summary: "Update applicant" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicantId", description: "Applicant ID" })
  @ApiResponse({
    status: 200,
    description: "Applicant updated successfully",
    type: ApplicantDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Applicant not found" })
  @ApiResponse({ status: 409, description: "Email already in use" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("applicantId") applicantId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateApplicantDto
  ): Promise<ApplicantDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.applicantsService.update(applicantId, organizationId, updateDto)
  }

  @Delete(":applicantId")
  @ApiOperation({ summary: "Delete applicant" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicantId", description: "Applicant ID" })
  @ApiResponse({
    status: 200,
    description: "Applicant deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Applicant not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("applicantId") applicantId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.applicantsService.delete(applicantId, organizationId)
  }
}
