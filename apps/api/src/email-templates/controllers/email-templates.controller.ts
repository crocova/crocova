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
import { EmailTemplateCategory, EmailTemplateStatus, OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateEmailTemplateDto } from "../dtos/create-email-template.dto"
import { EmailTemplateQueryDto } from "../dtos/email-template-query.dto"
import { EmailTemplateDto, EmailTemplateWithDetailsDto } from "../dtos/email-template.dto"
import { UpdateEmailTemplateDto } from "../dtos/update-email-template.dto"
import { EmailTemplatesService } from "../services/email-templates.service"

@ApiTags("email-templates")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/email-templates")
export class EmailTemplatesController {
  constructor(
    private readonly emailTemplatesService: EmailTemplatesService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new email template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Email template created successfully",
    type: EmailTemplateDto,
  })
  @ApiResponse({ status: 400, description: "Template name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateEmailTemplateDto
  ): Promise<EmailTemplateDto> {
    // Only owner/admin can create templates
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.emailTemplatesService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all email templates in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "page", required: false, description: "Page number" })
  @ApiQuery({ name: "limit", required: false, description: "Items per page" })
  @ApiQuery({ name: "search", required: false, description: "Search by name or subject" })
  @ApiQuery({
    name: "status",
    required: false,
    enum: EmailTemplateStatus,
    description: "Filter by status",
  })
  @ApiQuery({
    name: "category",
    required: false,
    enum: EmailTemplateCategory,
    description: "Filter by category",
  })
  @ApiQuery({ name: "sortBy", required: false, description: "Field to sort by" })
  @ApiQuery({
    name: "sortOrder",
    required: false,
    enum: ["asc", "desc"],
    description: "Sort order",
  })
  @ApiResponse({ status: 200, description: "List of email templates" })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query() query: EmailTemplateQueryDto
  ): Promise<PaginatedResponseDto<EmailTemplateWithDetailsDto>> {
    // Any member can view templates
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.emailTemplatesService.findAll(organizationId, query)
  }

  @Get(":templateId")
  @ApiOperation({ summary: "Get email template details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "templateId", description: "Email Template ID" })
  @ApiResponse({
    status: 200,
    description: "Email template details",
    type: EmailTemplateWithDetailsDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Email template not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("templateId") templateId: string,
    @Request() req: { user: UserDto }
  ): Promise<EmailTemplateWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.emailTemplatesService.findById(templateId, organizationId)
  }

  @Patch(":templateId")
  @ApiOperation({ summary: "Update email template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "templateId", description: "Email Template ID" })
  @ApiResponse({
    status: 200,
    description: "Email template updated successfully",
    type: EmailTemplateDto,
  })
  @ApiResponse({ status: 400, description: "Template name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Email template not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("templateId") templateId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateEmailTemplateDto
  ): Promise<EmailTemplateDto> {
    // Only owner/admin can update templates
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.emailTemplatesService.update(templateId, organizationId, req.user.id, updateDto)
  }

  @Delete(":templateId")
  @ApiOperation({ summary: "Delete email template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "templateId", description: "Email Template ID" })
  @ApiResponse({
    status: 200,
    description: "Email template deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Email template not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("templateId") templateId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    // Only org owner/admin can delete templates
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.emailTemplatesService.delete(templateId, organizationId, req.user.id)
  }

  @Post(":templateId/publish")
  @ApiOperation({ summary: "Publish email template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "templateId", description: "Email Template ID" })
  @ApiResponse({
    status: 200,
    description: "Email template published successfully",
    type: EmailTemplateDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Email template not found" })
  async publish(
    @Param("organizationId") organizationId: string,
    @Param("templateId") templateId: string,
    @Request() req: { user: UserDto }
  ): Promise<EmailTemplateDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.emailTemplatesService.publish(templateId, organizationId, req.user.id)
  }

  @Post(":templateId/archive")
  @ApiOperation({ summary: "Archive email template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "templateId", description: "Email Template ID" })
  @ApiResponse({
    status: 200,
    description: "Email template archived successfully",
    type: EmailTemplateDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Email template not found" })
  async archive(
    @Param("organizationId") organizationId: string,
    @Param("templateId") templateId: string,
    @Request() req: { user: UserDto }
  ): Promise<EmailTemplateDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.emailTemplatesService.archive(templateId, organizationId, req.user.id)
  }

  @Post(":templateId/restore")
  @ApiOperation({ summary: "Restore archived email template to draft" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "templateId", description: "Email Template ID" })
  @ApiResponse({
    status: 200,
    description: "Email template restored successfully",
    type: EmailTemplateDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Email template not found" })
  async restore(
    @Param("organizationId") organizationId: string,
    @Param("templateId") templateId: string,
    @Request() req: { user: UserDto }
  ): Promise<EmailTemplateDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.emailTemplatesService.restore(templateId, organizationId, req.user.id)
  }
}
