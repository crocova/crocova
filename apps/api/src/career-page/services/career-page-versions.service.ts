import { Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { CareerPageVersionDto, CareerPageVersionListItemDto } from "../dtos/career-page-version.dto"
import { CareerPageWithDetailsDto } from "../dtos/career-page.dto"
import { CareerPageVersionsRepository } from "../repositories/career-page-versions.repository"
import { CareerPageRepository } from "../repositories/career-page.repository"

const MAX_VERSIONS = 30

// Use string type for change types to avoid importing from @prisma/client
type VersionChangeType = "UPDATE" | "PUBLISH" | "UNPUBLISH"

@Injectable()
export class CareerPageVersionsService {
  constructor(
    @Inject(getLoggerToken(CareerPageVersionsService.name))
    private readonly logger: CrocovaLogger,
    private readonly careerPageRepository: CareerPageRepository,
    private readonly versionsRepository: CareerPageVersionsRepository
  ) {}

  // ============================================================================
  // Create Version (called before updates)
  // ============================================================================

  async createVersion(
    organizationId: string,
    changeType: VersionChangeType,
    userId?: string,
    changeSummary?: string
  ): Promise<CareerPageVersionDto> {
    // Get current career page with perks using repository
    const careerPage = await this.careerPageRepository.findRawWithPerks(organizationId)

    if (!careerPage) {
      throw new NotFoundException("Career page not found")
    }

    // Create version snapshot
    const version = await this.versionsRepository.create(
      careerPage,
      changeType,
      userId,
      changeSummary
    )

    this.logger.log("Career page version created", {
      organizationId,
      careerPageId: careerPage.id,
      versionId: version.id,
      versionNumber: version.versionNumber,
      changeType,
    })

    // Cleanup old versions (keep only MAX_VERSIONS)
    const deletedCount = await this.versionsRepository.cleanupOldVersions(
      careerPage.id,
      MAX_VERSIONS
    )

    if (deletedCount > 0) {
      this.logger.log("Old career page versions cleaned up", {
        careerPageId: careerPage.id,
        deletedCount,
      })
    }

    return version
  }

  // ============================================================================
  // List Versions
  // ============================================================================

  async getVersions(organizationId: string): Promise<CareerPageVersionListItemDto[]> {
    return this.versionsRepository.findByOrganizationId(organizationId, MAX_VERSIONS)
  }

  // ============================================================================
  // Restore from Version
  // ============================================================================

  async restoreVersion(
    organizationId: string,
    versionId: string,
    userId?: string
  ): Promise<CareerPageWithDetailsDto> {
    // Get the version to restore
    const version = await this.versionsRepository.findById(versionId, organizationId)

    if (!version) {
      throw new NotFoundException("Version not found")
    }

    // First, save current state as a new version before restoring
    await this.createVersion(
      organizationId,
      "UPDATE",
      userId,
      `State before restoring version ${version.versionNumber}`
    )

    // Update career page with version data (excluding status to avoid publish/unpublish side effects)
    await this.careerPageRepository.update(organizationId, {
      sectionsOrder: version.sectionsOrder,
      primaryColor: version.primaryColor ?? undefined,
      secondaryColor: version.secondaryColor ?? undefined,
      heroImageUrl: version.heroImageUrl ?? undefined,
      heroOverlayColor: version.heroOverlayColor ?? undefined,
      heroOverlayOpacity: version.heroOverlayOpacity ?? undefined,
      heroHeadline: version.heroHeadline ?? undefined,
      heroSubheadline: version.heroSubheadline ?? undefined,
      heroLogoPosition: version.heroLogoPosition ?? undefined,
      heroLogoSize: version.heroLogoSize ?? undefined,
      heroShowHeadline: version.heroShowHeadline,
      heroShowBackground: version.heroShowBackground,
      aboutTitle: version.aboutTitle ?? undefined,
      aboutContent: version.aboutContent ?? undefined,
      gaTrackingId: version.gaTrackingId ?? undefined,
      customHeadCode: version.customHeadCode ?? undefined,
      customBodyCode: version.customBodyCode ?? undefined,
      socialLinks: (version.socialLinks as Record<string, string>) ?? undefined,
      jobsShowSearch: version.jobsShowSearch,
    })

    // Restore perks: Delete current perks and recreate from snapshot
    const careerPageId = await this.careerPageRepository.getCareerPageId(organizationId)

    if (careerPageId) {
      // Soft delete all current perks using repository
      await this.careerPageRepository.softDeleteAllPerks(careerPageId)

      // Recreate perks from snapshot using repository
      if (version.perksSnapshot && version.perksSnapshot.length > 0) {
        const perksToCreate = version.perksSnapshot.map((perk) => ({
          icon: perk.icon,
          title: perk.title,
          description: perk.description,
          order: perk.order,
        }))
        await this.careerPageRepository.createPerks(careerPageId, perksToCreate)
      }
    }

    this.logger.log("Career page restored from version", {
      organizationId,
      versionId,
      versionNumber: version.versionNumber,
    })

    // Return the updated career page
    const result = await this.careerPageRepository.findByOrganizationId(organizationId)

    if (!result) {
      throw new NotFoundException("Career page not found after restore")
    }

    return result
  }
}
