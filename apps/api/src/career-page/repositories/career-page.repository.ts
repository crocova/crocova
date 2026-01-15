import { Injectable } from "@nestjs/common"
import { CareerPage, CareerPagePerk, CareerPageStatus, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import {
  CareerPageDto,
  CareerPagePerkDto,
  CareerPageWithDetailsDto,
  PublicCareerPageDto,
  PublicJobPostingSummaryDto,
} from "../dtos/career-page.dto"

type CareerPageWithRelations = CareerPage & {
  organization?: { name: string; logo: string | null; slug: string }
  perks?: CareerPagePerk[]
}

@Injectable()
export class CareerPageRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(careerPage: CareerPage): CareerPageDto {
    return plainToInstance(
      CareerPageDto,
      {
        ...careerPage,
        sectionsOrder: careerPage.sectionsOrder as string[],
        socialLinks: careerPage.socialLinks as Record<string, string>,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toPerkDto(perk: CareerPagePerk): CareerPagePerkDto {
    return plainToInstance(CareerPagePerkDto, perk, { excludeExtraneousValues: true })
  }

  private toWithDetailsDto(careerPage: CareerPageWithRelations): CareerPageWithDetailsDto {
    return plainToInstance(
      CareerPageWithDetailsDto,
      {
        ...careerPage,
        sectionsOrder: careerPage.sectionsOrder as string[],
        socialLinks: careerPage.socialLinks as Record<string, string>,
        perks: (careerPage.perks || []).map((p) => this.toPerkDto(p)),
      },
      { excludeExtraneousValues: true }
    )
  }

  private toPublicDto(careerPage: CareerPageWithRelations): PublicCareerPageDto {
    return plainToInstance(
      PublicCareerPageDto,
      {
        id: careerPage.id,
        organizationName: careerPage.organization?.name,
        organizationLogo: careerPage.organization?.logo,
        organizationSlug: careerPage.organization?.slug,
        sectionsOrder: careerPage.sectionsOrder as string[],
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
        socialLinks: careerPage.socialLinks as Record<string, string>,
        jobsShowSearch: careerPage.jobsShowSearch,
        gaTrackingId: careerPage.gaTrackingId,
        customHeadCode: careerPage.customHeadCode,
        customBodyCode: careerPage.customBodyCode,
        perks: (careerPage.perks || []).map((p) => this.toPerkDto(p)),
      },
      { excludeExtraneousValues: true }
    )
  }

  // ============================================================================
  // Career Page CRUD
  // ============================================================================

  async findByOrganizationId(organizationId: string): Promise<CareerPageWithDetailsDto | null> {
    const careerPage = await this.prisma.careerPage.findUnique({
      where: { organizationId, deletedAt: null },
      include: {
        perks: { where: { deletedAt: null }, orderBy: { order: "asc" } },
      },
    })

    return careerPage ? this.toWithDetailsDto(careerPage) : null
  }

  async findPublicByOrgSlug(orgSlug: string): Promise<PublicCareerPageDto | null> {
    const organization = await this.prisma.organization.findUnique({
      where: { slug: orgSlug, deletedAt: null },
      select: { id: true },
    })

    if (!organization) {
      return null
    }

    const careerPage = await this.prisma.careerPage.findUnique({
      where: {
        organizationId: organization.id,
        status: CareerPageStatus.PUBLISHED,
        deletedAt: null,
      },
      include: {
        organization: { select: { name: true, logo: true, slug: true } },
        perks: { where: { deletedAt: null }, orderBy: { order: "asc" } },
      },
    })

    return careerPage ? this.toPublicDto(careerPage) : null
  }

  async create(
    organizationId: string,
    data: {
      sectionsOrder?: string[]
      primaryColor?: string
      secondaryColor?: string
      heroImageUrl?: string
      heroOverlayColor?: string
      heroOverlayOpacity?: number
      heroHeadline?: string
      heroSubheadline?: string
      heroLogoPosition?: string
      heroLogoSize?: string
      heroShowHeadline?: boolean
      heroShowBackground?: boolean
      aboutTitle?: string
      aboutContent?: string
      gaTrackingId?: string
      customHeadCode?: string
      customBodyCode?: string
      socialLinks?: Record<string, string>
      jobsShowSearch?: boolean
    }
  ): Promise<CareerPageDto> {
    const careerPage = await this.prisma.careerPage.create({
      data: {
        organizationId,
        sectionsOrder: data.sectionsOrder as Prisma.InputJsonValue,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        heroImageUrl: data.heroImageUrl,
        heroOverlayColor: data.heroOverlayColor,
        heroOverlayOpacity: data.heroOverlayOpacity,
        heroHeadline: data.heroHeadline,
        heroSubheadline: data.heroSubheadline,
        heroLogoPosition: data.heroLogoPosition,
        heroLogoSize: data.heroLogoSize,
        heroShowHeadline: data.heroShowHeadline ?? true,
        heroShowBackground: data.heroShowBackground ?? true,
        aboutTitle: data.aboutTitle,
        aboutContent: data.aboutContent,
        gaTrackingId: data.gaTrackingId,
        customHeadCode: data.customHeadCode,
        customBodyCode: data.customBodyCode,
        socialLinks: data.socialLinks as Prisma.InputJsonValue,
        jobsShowSearch: data.jobsShowSearch,
      },
    })

    return this.toDto(careerPage)
  }

  async update(
    organizationId: string,
    data: {
      status?: CareerPageStatus
      sectionsOrder?: string[]
      primaryColor?: string
      secondaryColor?: string
      heroImageUrl?: string
      heroOverlayColor?: string
      heroOverlayOpacity?: number
      heroHeadline?: string
      heroSubheadline?: string
      heroLogoPosition?: string
      heroLogoSize?: string
      heroShowHeadline?: boolean
      heroShowBackground?: boolean
      aboutTitle?: string
      aboutContent?: string
      gaTrackingId?: string
      customHeadCode?: string
      customBodyCode?: string
      socialLinks?: Record<string, string>
      jobsShowSearch?: boolean
    }
  ): Promise<CareerPageDto | null> {
    const result = await this.prisma.careerPage.updateMany({
      where: { organizationId, deletedAt: null },
      data: {
        status: data.status,
        sectionsOrder: data.sectionsOrder as Prisma.InputJsonValue,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        heroImageUrl: data.heroImageUrl,
        heroOverlayColor: data.heroOverlayColor,
        heroOverlayOpacity: data.heroOverlayOpacity,
        heroHeadline: data.heroHeadline,
        heroSubheadline: data.heroSubheadline,
        heroLogoPosition: data.heroLogoPosition,
        heroLogoSize: data.heroLogoSize,
        heroShowHeadline: data.heroShowHeadline,
        heroShowBackground: data.heroShowBackground,
        aboutTitle: data.aboutTitle,
        aboutContent: data.aboutContent,
        gaTrackingId: data.gaTrackingId,
        customHeadCode: data.customHeadCode,
        customBodyCode: data.customBodyCode,
        socialLinks: data.socialLinks as Prisma.InputJsonValue,
        jobsShowSearch: data.jobsShowSearch,
      },
    })

    if (result.count === 0) {
      return null
    }

    const careerPage = await this.prisma.careerPage.findUnique({
      where: { organizationId },
    })

    return careerPage ? this.toDto(careerPage) : null
  }

  // ============================================================================
  // Perks CRUD
  // ============================================================================

  async createPerk(
    careerPageId: string,
    data: { icon: string; title: string; description?: string; order?: number }
  ): Promise<CareerPagePerkDto> {
    // Get max order if not provided
    let order = data.order
    if (order === undefined) {
      const maxOrder = await this.prisma.careerPagePerk.findFirst({
        where: { careerPageId, deletedAt: null },
        orderBy: { order: "desc" },
        select: { order: true },
      })
      order = (maxOrder?.order ?? -1) + 1
    }

    const perk = await this.prisma.careerPagePerk.create({
      data: {
        careerPageId,
        icon: data.icon,
        title: data.title,
        description: data.description,
        order,
      },
    })

    return this.toPerkDto(perk)
  }

  async updatePerk(
    perkId: string,
    careerPageId: string,
    data: { icon?: string; title?: string; description?: string; order?: number }
  ): Promise<CareerPagePerkDto | null> {
    const result = await this.prisma.careerPagePerk.updateMany({
      where: { id: perkId, careerPageId, deletedAt: null },
      data,
    })

    if (result.count === 0) {
      return null
    }

    const perk = await this.prisma.careerPagePerk.findUnique({
      where: { id: perkId },
    })

    return perk ? this.toPerkDto(perk) : null
  }

  async deletePerk(perkId: string, careerPageId: string): Promise<boolean> {
    const result = await this.prisma.careerPagePerk.updateMany({
      where: { id: perkId, careerPageId, deletedAt: null },
      data: { deletedAt: new Date() },
    })

    return result.count > 0
  }

  async reorderPerks(careerPageId: string, ids: string[]): Promise<void> {
    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.careerPagePerk.updateMany({
          where: { id, careerPageId, deletedAt: null },
          data: { order: index },
        })
      )
    )
  }

  // ============================================================================
  // Public Jobs for Career Page
  // ============================================================================

  async findPublishedJobsByOrgSlug(orgSlug: string): Promise<PublicJobPostingSummaryDto[] | null> {
    const organization = await this.prisma.organization.findUnique({
      where: { slug: orgSlug, deletedAt: null },
      select: { id: true },
    })

    if (!organization) {
      return null
    }

    const jobs = await this.prisma.jobPosting.findMany({
      where: {
        organizationId: organization.id,
        status: "PUBLISHED",
        deletedAt: null,
      },
      include: {
        department: { select: { name: true } },
        locations: {
          where: { deletedAt: null },
          include: {
            city: { select: { name: true } },
            country: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return jobs.map((job) =>
      plainToInstance(
        PublicJobPostingSummaryDto,
        {
          id: job.id,
          title: job.title,
          departmentName: job.department?.name,
          locations: job.locations.map((loc) => ({
            cityName: loc.city?.name,
            countryName: loc.country?.name || "",
            isRemote: loc.isRemote,
          })),
          createdAt: job.createdAt,
        },
        { excludeExtraneousValues: true }
      )
    )
  }

  // ============================================================================
  // Helper: Get career page ID from organization ID
  // ============================================================================

  async getCareerPageId(organizationId: string): Promise<string | null> {
    const careerPage = await this.prisma.careerPage.findUnique({
      where: { organizationId, deletedAt: null },
      select: { id: true },
    })

    return careerPage?.id || null
  }

  async getOrgSlug(organizationId: string): Promise<string | null> {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId, deletedAt: null },
      select: { slug: true },
    })

    return organization?.slug || null
  }

  // ============================================================================
  // Version-related methods
  // ============================================================================

  /**
   * Get raw career page with perks for version snapshot creation
   */
  async findRawWithPerks(
    organizationId: string
  ): Promise<(CareerPage & { perks: CareerPagePerk[] }) | null> {
    return this.prisma.careerPage.findUnique({
      where: { organizationId, deletedAt: null },
      include: {
        perks: { where: { deletedAt: null }, orderBy: { order: "asc" } },
      },
    })
  }

  /**
   * Restore career page from version snapshot (atomic transaction)
   */
  async restoreFromVersion(
    organizationId: string,
    careerPageId: string,
    data: {
      sectionsOrder?: string[]
      primaryColor?: string
      secondaryColor?: string
      heroImageUrl?: string
      heroOverlayColor?: string
      heroOverlayOpacity?: number
      heroHeadline?: string
      heroSubheadline?: string
      heroLogoPosition?: string
      heroLogoSize?: string
      heroShowHeadline?: boolean
      heroShowBackground?: boolean
      aboutTitle?: string
      aboutContent?: string
      gaTrackingId?: string
      customHeadCode?: string
      customBodyCode?: string
      socialLinks?: Record<string, string>
      jobsShowSearch?: boolean
    },
    perks: { icon: string; title: string; description?: string; order: number }[]
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Update career page
      await tx.careerPage.updateMany({
        where: { organizationId, deletedAt: null },
        data: {
          sectionsOrder: data.sectionsOrder as Prisma.InputJsonValue,
          primaryColor: data.primaryColor,
          secondaryColor: data.secondaryColor,
          heroImageUrl: data.heroImageUrl,
          heroOverlayColor: data.heroOverlayColor,
          heroOverlayOpacity: data.heroOverlayOpacity,
          heroHeadline: data.heroHeadline,
          heroSubheadline: data.heroSubheadline,
          heroLogoPosition: data.heroLogoPosition,
          heroLogoSize: data.heroLogoSize,
          heroShowHeadline: data.heroShowHeadline,
          heroShowBackground: data.heroShowBackground,
          aboutTitle: data.aboutTitle,
          aboutContent: data.aboutContent,
          gaTrackingId: data.gaTrackingId,
          customHeadCode: data.customHeadCode,
          customBodyCode: data.customBodyCode,
          socialLinks: data.socialLinks as Prisma.InputJsonValue,
          jobsShowSearch: data.jobsShowSearch,
        },
      })

      // Soft delete all current perks
      await tx.careerPagePerk.updateMany({
        where: { careerPageId, deletedAt: null },
        data: { deletedAt: new Date() },
      })

      // Recreate perks from snapshot
      if (perks.length > 0) {
        await tx.careerPagePerk.createMany({
          data: perks.map((perk) => ({
            careerPageId,
            icon: perk.icon,
            title: perk.title,
            description: perk.description,
            order: perk.order,
          })),
        })
      }
    })
  }
}
