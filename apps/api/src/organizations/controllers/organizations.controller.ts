import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { FileValidationPipe } from "../../common/pipes/file-validation.pipe"
import { UserDto } from "../../users/dtos/user.dto"
import {
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
} from "../dtos/organization.dto"
import { UpdateOrganizationDto } from "../dtos/update-organization.dto"
import { UpdateReminderSettingsDto } from "../dtos/update-reminder-settings.dto"
import { UploadLogoResponseDto } from "../dtos/upload-logo.dto"
import { OrganizationsService } from "../services/organizations.service"
import { ReminderSettingsDto } from "../types/organization-settings.types"

@ApiTags("organizations")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations")
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get("my")
  @ApiOperation({ summary: "Get all organizations for current user" })
  @ApiResponse({
    status: 200,
    description: "List of user organizations",
    type: [OrganizationWithUserRoleDto],
  })
  async findMyOrganizations(
    @Request() req: { user: UserDto }
  ): Promise<OrganizationWithUserRoleDto[]> {
    return this.organizationsService.findAllForUser(req.user.id)
  }

  @Get("current")
  @ApiOperation({ summary: "Get current organization" })
  @ApiResponse({
    status: 200,
    description: "Current organization details",
    type: OrganizationWithDetailsDto,
  })
  async getCurrentOrganization(
    @Request() req: { user: UserDto }
  ): Promise<OrganizationWithDetailsDto | null> {
    if (!req.user.currentOrganizationId) {
      return null
    }
    return this.organizationsService.findById(req.user.currentOrganizationId)
  }

  @Get(":id")
  @ApiOperation({ summary: "Get organization by ID" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Organization details",
    type: OrganizationWithDetailsDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async findOne(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<OrganizationWithDetailsDto> {
    // Check if user is a member
    const isMember = await this.organizationsService.isMember(id, req.user.id)
    if (!isMember && req.user.role !== "ADMIN") {
      throw new ForbiddenException("Not a member of this organization")
    }
    return this.organizationsService.findById(id)
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update organization" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Organization updated successfully",
    type: OrganizationDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async update(
    @Param("id") id: string,
    @Request() req: { user: UserDto },
    @Body() updateOrgDto: UpdateOrganizationDto
  ): Promise<OrganizationDto> {
    return this.organizationsService.update(id, req.user.id, updateOrgDto)
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete organization" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Organization deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Only owner can delete organization" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async remove(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    return this.organizationsService.delete(id, req.user.id)
  }

  @Post(":id/switch")
  @ApiOperation({ summary: "Switch to this organization" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "Switched to organization successfully" })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async switchOrganization(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean; organizationId: string }> {
    return this.organizationsService.switchOrganization(req.user.id, id)
  }

  @Post(":id/logo")
  @ApiOperation({ summary: "Upload organization logo" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
          description: "Image file (JPEG, PNG, GIF, WebP, SVG)",
        },
      },
      required: ["file"],
    },
  })
  @ApiResponse({
    status: 200,
    description: "Logo uploaded successfully",
    type: UploadLogoResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invalid file or file too large" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @UseInterceptors(FileInterceptor("file"))
  async uploadLogo(
    @Param("id") id: string,
    @Request() req: { user: UserDto },
    @UploadedFile(
      new FileValidationPipe({
        maxSize: 5 * 1024 * 1024,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"],
      })
    )
    file: Express.Multer.File
  ): Promise<UploadLogoResponseDto> {
    return this.organizationsService.uploadLogo(id, req.user.id, file)
  }

  @Delete(":id/logo")
  @ApiOperation({ summary: "Delete organization logo" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Logo deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async deleteLogo(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<SuccessResponseDto> {
    return this.organizationsService.deleteLogo(id, req.user.id)
  }

  @Get(":id/settings/reminders")
  @ApiOperation({ summary: "Get organization reminder settings" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Reminder settings retrieved successfully",
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async getReminderSettings(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<ReminderSettingsDto> {
    // Check if user is a member
    const isMember = await this.organizationsService.isMember(id, req.user.id)
    if (!isMember && req.user.role !== "ADMIN") {
      throw new ForbiddenException("Not a member of this organization")
    }
    return this.organizationsService.getReminderSettings(id)
  }

  @Patch(":id/settings/reminders")
  @ApiOperation({ summary: "Update organization reminder settings" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Reminder settings updated successfully",
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async updateReminderSettings(
    @Param("id") id: string,
    @Request() req: { user: UserDto },
    @Body() dto: UpdateReminderSettingsDto
  ): Promise<ReminderSettingsDto> {
    return this.organizationsService.updateReminderSettings(id, req.user.id, dto)
  }
}
