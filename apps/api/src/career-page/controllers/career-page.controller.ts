import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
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
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { FileValidationPipe } from "../../common/pipes/file-validation.pipe"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CareerPageVersionListItemDto } from "../dtos/career-page-version.dto"
import { CareerPagePerkDto, CareerPageWithDetailsDto } from "../dtos/career-page.dto"
import { CreateCareerPageDto } from "../dtos/create-career-page.dto"
import { CreatePerkDto, ReorderPerksDto, UpdatePerkDto } from "../dtos/perk.dto"
import { UpdateCareerPageDto } from "../dtos/update-career-page.dto"
import { CareerPageVersionsService } from "../services/career-page-versions.service"
import { CareerPageService } from "../services/career-page.service"

@ApiTags("career-page")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/career-page")
export class CareerPageController {
  constructor(
    private readonly careerPageService: CareerPageService,
    private readonly versionsService: CareerPageVersionsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  // ============================================================================
  // Career Page CRUD
  // ============================================================================

  @Get()
  @ApiOperation({ summary: "Get career page for organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "Career page details", type: CareerPageWithDetailsDto })
  @ApiResponse({ status: 404, description: "Career page not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<CareerPageWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    const careerPage = await this.careerPageService.findByOrganizationId(organizationId)
    if (!careerPage) {
      throw new NotFoundException("Career page not found")
    }
    return careerPage
  }

  @Post()
  @ApiOperation({ summary: "Create career page for organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 201, description: "Career page created", type: CareerPageWithDetailsDto })
  @ApiResponse({ status: 409, description: "Career page already exists" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateCareerPageDto
  ): Promise<CareerPageWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.create(organizationId, createDto)
  }

  @Patch()
  @ApiOperation({ summary: "Update career page" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "Career page updated", type: CareerPageWithDetailsDto })
  @ApiResponse({ status: 404, description: "Career page not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateCareerPageDto
  ): Promise<CareerPageWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.update(organizationId, updateDto, req.user.id)
  }

  @Post("publish")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Publish career page" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Career page published",
    type: CareerPageWithDetailsDto,
  })
  async publish(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<CareerPageWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.publish(organizationId, req.user.id)
  }

  @Post("unpublish")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Unpublish career page" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Career page unpublished",
    type: CareerPageWithDetailsDto,
  })
  async unpublish(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<CareerPageWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.unpublish(organizationId, req.user.id)
  }

  // ============================================================================
  // Hero Image Upload
  // ============================================================================

  @Post("hero-image")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Upload hero background image" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
          description: "Image file (JPEG, PNG, WEBP)",
        },
      },
      required: ["file"],
    },
  })
  @ApiResponse({
    status: 200,
    description: "Hero image uploaded successfully",
    schema: {
      type: "object",
      properties: {
        url: { type: "string", description: "URL of the uploaded image" },
      },
    },
  })
  @ApiResponse({ status: 400, description: "Invalid file or file too large" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @UseInterceptors(FileInterceptor("file"))
  async uploadHeroImage(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @UploadedFile(
      new FileValidationPipe({
        maxSize: 5 * 1024 * 1024,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      })
    )
    file: Express.Multer.File
  ): Promise<{ url: string }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.uploadHeroImage(organizationId, file)
  }

  @Delete("hero-image")
  @ApiOperation({ summary: "Delete hero background image" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Hero image deleted successfully",
    type: SuccessResponseDto,
  })
  async deleteHeroImage(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.deleteHeroImage(organizationId)
  }

  // ============================================================================
  // Perks CRUD
  // ============================================================================

  @Post("perks")
  @ApiOperation({ summary: "Create perk" })
  @ApiResponse({ status: 201, description: "Perk created", type: CareerPagePerkDto })
  async createPerk(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreatePerkDto
  ): Promise<CareerPagePerkDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.createPerk(organizationId, createDto)
  }

  // IMPORTANT: Static route must come BEFORE parameterized route
  @Patch("perks/reorder")
  @ApiOperation({ summary: "Reorder perks" })
  @ApiResponse({ status: 200, description: "Perks reordered", type: SuccessResponseDto })
  async reorderPerks(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() reorderDto: ReorderPerksDto
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.reorderPerks(organizationId, reorderDto.ids)
  }

  @Patch("perks/:perkId")
  @ApiOperation({ summary: "Update perk" })
  @ApiResponse({ status: 200, description: "Perk updated", type: CareerPagePerkDto })
  async updatePerk(
    @Param("organizationId") organizationId: string,
    @Param("perkId") perkId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdatePerkDto
  ): Promise<CareerPagePerkDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.updatePerk(organizationId, perkId, updateDto)
  }

  @Delete("perks/:perkId")
  @ApiOperation({ summary: "Delete perk" })
  @ApiResponse({ status: 200, description: "Perk deleted", type: SuccessResponseDto })
  async deletePerk(
    @Param("organizationId") organizationId: string,
    @Param("perkId") perkId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.careerPageService.deletePerk(organizationId, perkId)
  }

  // ============================================================================
  // Version History
  // ============================================================================

  @Get("versions")
  @ApiOperation({ summary: "Get version history for career page" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Version history list",
    type: [CareerPageVersionListItemDto],
  })
  async getVersions(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<CareerPageVersionListItemDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.versionsService.getVersions(organizationId)
  }

  @Post("versions/:versionId/restore")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Restore career page from a previous version" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "versionId", description: "Version ID to restore" })
  @ApiResponse({
    status: 200,
    description: "Career page restored successfully",
    type: CareerPageWithDetailsDto,
  })
  @ApiResponse({ status: 404, description: "Version not found" })
  async restoreVersion(
    @Param("organizationId") organizationId: string,
    @Param("versionId") versionId: string,
    @Request() req: { user: UserDto }
  ): Promise<CareerPageWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.versionsService.restoreVersion(organizationId, versionId, req.user.id)
  }
}
