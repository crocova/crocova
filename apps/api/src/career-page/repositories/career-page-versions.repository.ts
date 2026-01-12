import { Injectable } from "@nestjs/common"
import { CareerPage, CareerPagePerk, CareerPageVersion, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { CareerPageVersionDto, CareerPageVersionListItemDto } from "../dtos/career-page-version.dto"
import { CareerPagePerkDto } from "../dtos/career-page.dto"

type CareerPageWithPerks = CareerPage & {
  perks: CareerPagePerk[]
}

type CareerPageVersionWithUser = CareerPageVersion & {
  user?: { name: string | null } | null
}

const MAX_VERSIONS = 30

@Injectable()
export class CareerPageVersionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // Transform Helpers
  // ============================================================================

  private toListItemDto(version: CareerPageVersionWithUser): CareerPageVersionListItemDto {
    return plainToInstance(
      CareerPageVersionListItemDto,
      {
        id: version.id,
        versionNumber: version.versionNumber,
        changeType: version.changeType,
        changeSummary: version.changeSummary,
        userId: version.userId,
        userName: version.user?.name,
        status: version.status,
        createdAt: version.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toDto(version: CareerPageVersionWithUser): CareerPageVersionDto {
    const perksSnapshot = (version.perksSnapshot as unknown as CareerPagePerkDto[]) || []

    return plainToInstance(
      CareerPageVersionDto,
      {
        id: version.id,
        careerPageId: version.careerPageId,
        organizationId: version.organizationId,
        versionNumber: version.versionNumber,
        status: version.status,
        sectionsOrder: (version.sectionsOrder as string[]) || [],
        primaryColor: version.primaryColor,
        secondaryColor: version.secondaryColor,
        heroImageUrl: version.heroImageUrl,
        heroOverlayColor: version.heroOverlayColor,
        heroOverlayOpacity: version.heroOverlayOpacity,
        heroHeadline: version.heroHeadline,
        heroSubheadline: version.heroSubheadline,
        heroLogoPosition: version.heroLogoPosition,
        heroLogoSize: version.heroLogoSize,
        heroShowHeadline: version.heroShowHeadline,
        heroShowBackground: version.heroShowBackground,
        aboutTitle: version.aboutTitle,
        aboutContent: version.aboutContent,
        gaTrackingId: version.gaTrackingId,
        customHeadCode: version.customHeadCode,
        customBodyCode: version.customBodyCode,
        socialLinks: version.socialLinks as Record<string, string>,
        jobsShowSearch: version.jobsShowSearch,
        perksSnapshot,
        changeType: version.changeType,
        changeSummary: version.changeSummary,
        userId: version.userId,
        userName: version.user?.name,
        createdAt: version.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  // ============================================================================
  // Create Version Snapshot
  // ============================================================================

  async create(
    careerPage: CareerPageWithPerks,
    changeType: "UPDATE" | "PUBLISH" | "UNPUBLISH",
    userId?: string,
    changeSummary?: string
  ): Promise<CareerPageVersionDto> {
    // Get next version number (including soft-deleted to ensure unique version numbers)
    const lastVersion = await this.prisma.careerPageVersion.findFirst({
      where: { careerPageId: careerPage.id },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true },
    })

    const versionNumber = (lastVersion?.versionNumber || 0) + 1

    // Create perks snapshot
    const perksSnapshot = careerPage.perks.map((perk) => ({
      id: perk.id,
      icon: perk.icon,
      title: perk.title,
      description: perk.description,
      order: perk.order,
    }))

    const version = await this.prisma.careerPageVersion.create({
      data: {
        careerPageId: careerPage.id,
        organizationId: careerPage.organizationId,
        versionNumber,
        status: careerPage.status,
        sectionsOrder: careerPage.sectionsOrder as Prisma.InputJsonValue,
        primaryColor: careerPage.primaryColor,
        secondaryColor: careerPage.secondaryColor,
        heroImageUrl: careerPage.heroImageUrl,
        heroOverlayColor: careerPage.heroOverlayColor,
        heroOverlayOpacity: careerPage.heroOverlayOpacity,
        heroHeadline: careerPage.heroHeadline,
        heroSubheadline: careerPage.heroSubheadline,
        heroLogoPosition: careerPage.heroLogoPosition,
        heroLogoSize: careerPage.heroLogoSize,
        heroShowHeadline: careerPage.heroShowHeadline,
        heroShowBackground: careerPage.heroShowBackground,
        aboutTitle: careerPage.aboutTitle,
        aboutContent: careerPage.aboutContent,
        gaTrackingId: careerPage.gaTrackingId,
        customHeadCode: careerPage.customHeadCode,
        customBodyCode: careerPage.customBodyCode,
        socialLinks: careerPage.socialLinks as Prisma.InputJsonValue,
        jobsShowSearch: careerPage.jobsShowSearch,
        perksSnapshot: perksSnapshot as Prisma.InputJsonValue,
        changeType,
        changeSummary,
        userId,
      },
      include: {
        user: { select: { name: true } },
      },
    })

    return this.toDto(version)
  }

  // ============================================================================
  // Find Versions
  // ============================================================================

  async findByOrganizationId(
    organizationId: string,
    limit = MAX_VERSIONS
  ): Promise<CareerPageVersionListItemDto[]> {
    const versions = await this.prisma.careerPageVersion.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        user: { select: { name: true } },
      },
    })

    return versions.map((v) => this.toListItemDto(v))
  }

  async findById(id: string, organizationId: string): Promise<CareerPageVersionDto | null> {
    const version = await this.prisma.careerPageVersion.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        user: { select: { name: true } },
      },
    })

    return version ? this.toDto(version) : null
  }

  // ============================================================================
  // Cleanup Old Versions
  // ============================================================================

  async cleanupOldVersions(careerPageId: string, keepCount = MAX_VERSIONS): Promise<number> {
    // Find versions to keep (newest by keepCount, excluding soft-deleted)
    const versionsToKeep = await this.prisma.careerPageVersion.findMany({
      where: { careerPageId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: keepCount,
      select: { id: true },
    })

    const idsToKeep = versionsToKeep.map((v) => v.id)

    // Soft delete versions not in the keep list
    const result = await this.prisma.careerPageVersion.updateMany({
      where: {
        careerPageId,
        id: { notIn: idsToKeep },
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    })

    return result.count
  }
}
