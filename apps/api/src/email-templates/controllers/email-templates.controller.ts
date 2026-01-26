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
import { EmailTemplateCategory, EmailTemplateStatus } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateEmailTemplateDto } from "../dtos/create-email-template.dto"
import { EmailTemplateQueryDto } from "../dtos/email-template-query.dto"
import { EmailTemplateDto, EmailTemplateWithDetailsDto } from "../dtos/email-template.dto"
import { UpdateEmailTemplateDto } from "../dtos/update-email-template.dto"
import { EmailTemplatesService } from "../services/email-templates.service"

@ApiTags("email-templates")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/email-templates")
export class EmailTemplatesController {
  constructor(private readonly emailTemplatesService: EmailTemplatesService) {}

  @Post()
  @CheckPermission("manage", "EmailTemplate")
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
    return this.emailTemplatesService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @CheckPermission("read", "EmailTemplate")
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
    @Request() _req: { user: UserDto },
    @Query() query: EmailTemplateQueryDto
  ): Promise<PaginatedResponseDto<EmailTemplateWithDetailsDto>> {
    return this.emailTemplatesService.findAll(organizationId, query)
  }

  @Get(":templateId")
  @CheckPermission("read", "EmailTemplate")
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
    @Request() _req: { user: UserDto }
  ): Promise<EmailTemplateWithDetailsDto> {
    return this.emailTemplatesService.findById(templateId, organizationId)
  }

  @Patch(":templateId")
  @CheckPermission("manage", "EmailTemplate")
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
    return this.emailTemplatesService.update(templateId, organizationId, req.user.id, updateDto)
  }

  @Delete(":templateId")
  @CheckPermission("manage", "EmailTemplate")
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
    return this.emailTemplatesService.delete(templateId, organizationId, req.user.id)
  }
}
