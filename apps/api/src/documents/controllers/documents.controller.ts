import {
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Request,
  Res,
  UseGuards,
} from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"
import { Response } from "express"

import { ApplicationsService } from "../../applications/services/applications.service"
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { DownloadUrlResponseDto } from "../dtos/upload-response.dto"
import { DocumentsService } from "../services/documents.service"

@ApiTags("documents")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/applications/:applicationId")
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly applicationsService: ApplicationsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Get("resume")
  @ApiOperation({ summary: "Get presigned URL to download application resume" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiResponse({
    status: 200,
    description: "Download URL generated successfully",
    type: DownloadUrlResponseDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Application or resume not found" })
  async getResumeDownloadUrl(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto }
  ): Promise<DownloadUrlResponseDto> {
    // Verify user has access to this organization
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    // Get application and verify it belongs to this organization
    const application = await this.applicationsService.findById(applicationId)

    if (application.organizationId !== organizationId) {
      throw new ForbiddenException("Application does not belong to this organization")
    }

    if (!application.resumeUrl) {
      throw new NotFoundException("No resume attached to this application")
    }

    const key = this.documentsService.extractKeyFromStoredValue(application.resumeUrl)

    return this.documentsService.generateDownloadUrl(key, application.resumeFileName || undefined)
  }

  @Get("resume/download")
  @ApiOperation({
    summary: "Download application resume directly",
    description: "Streams the resume file directly through the API. No expiring URLs.",
  })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiProduces("application/pdf", "application/msword", "application/octet-stream")
  @ApiResponse({
    status: 200,
    description: "Resume file stream",
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Application or resume not found" })
  async downloadResume(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto },
    @Res() res: Response
  ): Promise<void> {
    // Verify user has access to this organization
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    // Get application and verify it belongs to this organization
    const application = await this.applicationsService.findById(applicationId)

    if (application.organizationId !== organizationId) {
      throw new ForbiddenException("Application does not belong to this organization")
    }

    if (!application.resumeUrl) {
      throw new NotFoundException("No resume attached to this application")
    }

    const key = this.documentsService.extractKeyFromStoredValue(application.resumeUrl)

    // Stream the file from S3
    const fileData = await this.documentsService.streamFile(
      key,
      application.resumeFileName || undefined
    )

    // Set response headers
    res.setHeader("Content-Type", fileData.contentType)
    res.setHeader("Content-Length", fileData.contentLength)
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(fileData.fileName)}"`
    )

    // Pipe the S3 stream to the response
    fileData.stream.pipe(res)
  }
}
