import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  CareerPageChangedEvent,
  CareerPageChangeType,
} from "../../common/cache/events/public-cache.events"
import { PublicCacheService } from "../../common/cache/services/public-cache.service"
import { S3Service } from "../../s3/services/s3.service"
import {
  CareerPagePerkDto,
  CareerPageWithDetailsDto,
  PublicCareerPageDto,
  PublicJobPostingSummaryDto,
} from "../dtos/career-page.dto"
import { CreateCareerPageDto } from "../dtos/create-career-page.dto"
import { CreatePerkDto, UpdatePerkDto } from "../dtos/perk.dto"
import { UpdateCareerPageDto } from "../dtos/update-career-page.dto"
import { CareerPageRepository } from "../repositories/career-page.repository"
import { CareerPageVersionsService } from "./career-page-versions.service"

@Injectable()
export class CareerPageService {
  constructor(
    @Inject(getLoggerToken(CareerPageService.name))
    private readonly logger: CrocovaLogger,
    private readonly careerPageRepository: CareerPageRepository,
    private readonly versionsService: CareerPageVersionsService,
    private readonly s3Service: S3Service,
    private readonly eventEmitter: EventEmitter2,
    private readonly publicCacheService: PublicCacheService
  ) {}

  // ============================================================================
  // Career Page CRUD
  // ============================================================================

  async findByOrganizationId(organizationId: string): Promise<CareerPageWithDetailsDto | null> {
    return this.careerPageRepository.findByOrganizationId(organizationId)
  }

  async findPublicByOrgSlug(orgSlug: string): Promise<PublicCareerPageDto> {
    return this.publicCacheService.getCareerPage(orgSlug, async () => {
      const careerPage = await this.careerPageRepository.findPublicByOrgSlug(orgSlug)

      if (!careerPage) {
        throw new NotFoundException("Career page not found or not published")
      }

      return careerPage
    })
  }

  async create(
    organizationId: string,
    data: CreateCareerPageDto
  ): Promise<CareerPageWithDetailsDto> {
    // Check if career page already exists
    const existing = await this.careerPageRepository.findByOrganizationId(organizationId)
    if (existing) {
      throw new ConflictException("Career page already exists for this organization")
    }

    const careerPage = await this.careerPageRepository.create(organizationId, data)

    this.logger.log("Career page created", { organizationId, careerPageId: careerPage.id })

    // Return with details (empty arrays for perks, testimonials, gallery)
    return this.careerPageRepository.findByOrganizationId(
      organizationId
    ) as Promise<CareerPageWithDetailsDto>
  }

  async update(
    organizationId: string,
    data: UpdateCareerPageDto,
    userId?: string
  ): Promise<CareerPageWithDetailsDto> {
    const existing = await this.careerPageRepository.findByOrganizationId(organizationId)
    if (!existing) {
      throw new NotFoundException("Career page not found")
    }

    // Save version before updating
    await this.versionsService.createVersion(
      organizationId,
      "UPDATE",
      userId,
      "Career page updated"
    )

    await this.careerPageRepository.update(organizationId, data)

    this.logger.log("Career page updated", { organizationId, careerPageId: existing.id })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "update")

    return this.careerPageRepository.findByOrganizationId(
      organizationId
    ) as Promise<CareerPageWithDetailsDto>
  }

  async publish(organizationId: string, userId?: string): Promise<CareerPageWithDetailsDto> {
    const existing = await this.careerPageRepository.findByOrganizationId(organizationId)
    if (!existing) {
      throw new NotFoundException("Career page not found")
    }

    // Save version before publishing
    await this.versionsService.createVersion(
      organizationId,
      "PUBLISH",
      userId,
      "Career page published"
    )

    await this.careerPageRepository.update(organizationId, { status: "PUBLISHED" as const })

    this.logger.log("Career page published", { organizationId, careerPageId: existing.id })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "publish")

    return this.careerPageRepository.findByOrganizationId(
      organizationId
    ) as Promise<CareerPageWithDetailsDto>
  }

  async unpublish(organizationId: string, userId?: string): Promise<CareerPageWithDetailsDto> {
    const existing = await this.careerPageRepository.findByOrganizationId(organizationId)
    if (!existing) {
      throw new NotFoundException("Career page not found")
    }

    // Save version before unpublishing
    await this.versionsService.createVersion(
      organizationId,
      "UNPUBLISH",
      userId,
      "Career page unpublished"
    )

    await this.careerPageRepository.update(organizationId, { status: "DRAFT" as const })

    this.logger.log("Career page unpublished", { organizationId, careerPageId: existing.id })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "unpublish")

    return this.careerPageRepository.findByOrganizationId(
      organizationId
    ) as Promise<CareerPageWithDetailsDto>
  }

  // ============================================================================
  // Hero Image Upload
  // ============================================================================

  async uploadHeroImage(
    organizationId: string,
    file: Express.Multer.File
  ): Promise<{ url: string }> {
    const existing = await this.careerPageRepository.findByOrganizationId(organizationId)
    if (!existing) {
      throw new NotFoundException("Career page not found")
    }

    // Upload new image first to avoid data loss if upload fails
    const result = await this.s3Service.uploadFile(
      file.buffer,
      `organizations/${organizationId}/career-page`,
      file.originalname,
      file.mimetype
    )

    // Delete old image only after successful upload
    if (existing.heroImageUrl) {
      const oldKey = this.s3Service.extractKeyFromUrl(existing.heroImageUrl)
      if (oldKey) {
        await this.s3Service.deleteFile(oldKey)
      }
    }

    // Update career page with new hero image URL
    await this.careerPageRepository.update(organizationId, {
      heroImageUrl: result.url,
    })

    this.logger.log("Hero image uploaded", { organizationId, url: result.url })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "hero_change")

    return { url: result.url }
  }

  async deleteHeroImage(organizationId: string): Promise<{ success: boolean }> {
    const existing = await this.careerPageRepository.findByOrganizationId(organizationId)
    if (!existing) {
      throw new NotFoundException("Career page not found")
    }

    if (existing.heroImageUrl) {
      const key = this.s3Service.extractKeyFromUrl(existing.heroImageUrl)
      if (key) {
        await this.s3Service.deleteFile(key)
      }
    }

    // Clear the hero image URL
    await this.careerPageRepository.update(organizationId, {
      heroImageUrl: null,
    })

    this.logger.log("Hero image deleted", { organizationId })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "hero_change")

    return { success: true }
  }

  // ============================================================================
  // Perks CRUD
  // ============================================================================

  async createPerk(organizationId: string, data: CreatePerkDto): Promise<CareerPagePerkDto> {
    const careerPageId = await this.getCareerPageId(organizationId)
    const perk = await this.careerPageRepository.createPerk(careerPageId, data)

    this.logger.log("Perk created", { organizationId, perkId: perk.id })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "perk_change")

    return perk
  }

  async updatePerk(
    organizationId: string,
    perkId: string,
    data: UpdatePerkDto
  ): Promise<CareerPagePerkDto> {
    const careerPageId = await this.getCareerPageId(organizationId)
    const perk = await this.careerPageRepository.updatePerk(perkId, careerPageId, data)

    if (!perk) {
      throw new NotFoundException("Perk not found")
    }

    this.logger.log("Perk updated", { organizationId, perkId })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "perk_change")

    return perk
  }

  async deletePerk(organizationId: string, perkId: string): Promise<{ success: boolean }> {
    const careerPageId = await this.getCareerPageId(organizationId)
    const deleted = await this.careerPageRepository.deletePerk(perkId, careerPageId)

    if (!deleted) {
      throw new NotFoundException("Perk not found")
    }

    this.logger.log("Perk deleted", { organizationId, perkId })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "perk_change")

    return { success: true }
  }

  async reorderPerks(organizationId: string, ids: string[]): Promise<{ success: boolean }> {
    const careerPageId = await this.getCareerPageId(organizationId)
    await this.careerPageRepository.reorderPerks(careerPageId, ids)

    this.logger.log("Perks reordered", { organizationId })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(organizationId, "perk_change")

    return { success: true }
  }

  // ============================================================================
  // Public Jobs
  // ============================================================================

  async findPublishedJobs(orgSlug: string): Promise<PublicJobPostingSummaryDto[]> {
    return this.publicCacheService.getJobsList(orgSlug, async () => {
      const result = await this.careerPageRepository.findPublishedJobsByOrgSlug(orgSlug)

      // If the result is null, org was not found
      if (result === null) {
        throw new NotFoundException("Organization not found")
      }

      return result
    })
  }

  // ============================================================================
  // Helpers
  // ============================================================================

  private async getCareerPageId(organizationId: string): Promise<string> {
    const careerPageId = await this.careerPageRepository.getCareerPageId(organizationId)

    if (!careerPageId) {
      throw new NotFoundException("Career page not found. Please create one first.")
    }

    return careerPageId
  }

  private async emitCacheInvalidation(
    organizationId: string,
    changeType: CareerPageChangeType
  ): Promise<void> {
    const orgSlug = await this.careerPageRepository.getOrgSlug(organizationId)
    if (orgSlug) {
      this.eventEmitter.emit(
        CareerPageChangedEvent.eventName,
        new CareerPageChangedEvent(organizationId, orgSlug, changeType)
      )
    }
  }
}
