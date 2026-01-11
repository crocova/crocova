import { CareerPageStatus } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"
import { createOrganizationFixture } from "./organization.fixture"

export interface CreateCareerPageFixtureInput {
  organizationId?: string
  status?: CareerPageStatus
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
  sectionsOrder?: string[]
}

/**
 * Create a career page in the test database
 */
export async function createCareerPageFixture(input: CreateCareerPageFixtureInput = {}) {
  const prisma = getTestPrismaClient()

  // Create org if not provided
  let organizationId = input.organizationId

  if (!organizationId) {
    const org = await createOrganizationFixture()
    organizationId = org.id
  }

  return prisma.careerPage.create({
    data: {
      id: generateId(),
      organizationId,
      status: input.status ?? CareerPageStatus.DRAFT,
      primaryColor: input.primaryColor,
      secondaryColor: input.secondaryColor,
      heroImageUrl: input.heroImageUrl,
      heroOverlayColor: input.heroOverlayColor,
      heroOverlayOpacity: input.heroOverlayOpacity ?? 0.5,
      heroHeadline: input.heroHeadline ?? "Join Our Team",
      heroSubheadline: input.heroSubheadline ?? "Build the future with us",
      heroLogoPosition: input.heroLogoPosition ?? "top",
      heroLogoSize: input.heroLogoSize ?? "medium",
      heroShowHeadline: input.heroShowHeadline ?? true,
      heroShowBackground: input.heroShowBackground ?? true,
      aboutTitle: input.aboutTitle ?? "About Us",
      aboutContent: input.aboutContent,
      gaTrackingId: input.gaTrackingId,
      customHeadCode: input.customHeadCode,
      customBodyCode: input.customBodyCode,
      socialLinks: input.socialLinks ?? {},
      jobsShowSearch: input.jobsShowSearch ?? true,
      sectionsOrder: input.sectionsOrder ?? ["hero", "about", "perks", "jobs", "social"],
    },
    include: {
      organization: true,
      perks: {
        where: { deletedAt: null },
        orderBy: { order: "asc" },
      },
    },
  })
}

/**
 * Create a published career page
 */
export async function createPublishedCareerPageFixture(input: CreateCareerPageFixtureInput = {}) {
  return createCareerPageFixture({
    ...input,
    status: CareerPageStatus.PUBLISHED,
  })
}

export interface CreatePerkFixtureInput {
  careerPageId: string
  icon?: string
  title?: string
  description?: string
  order?: number
}

/**
 * Create a career page perk
 */
export async function createPerkFixture(input: CreatePerkFixtureInput) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`

  // If order not provided, calculate max order + 1
  let order = input.order
  if (order === undefined) {
    const maxOrderPerk = await prisma.careerPagePerk.findFirst({
      where: { careerPageId: input.careerPageId, deletedAt: null },
      orderBy: { order: "desc" },
      select: { order: true },
    })
    order = maxOrderPerk ? maxOrderPerk.order + 1 : 0
  }

  return prisma.careerPagePerk.create({
    data: {
      id: generateId(),
      careerPageId: input.careerPageId,
      icon: input.icon ?? "briefcase",
      title: input.title ?? `Test Perk ${uniqueSuffix}`,
      description: input.description,
      order,
    },
  })
}

/**
 * Create multiple perks with sequential order
 */
export async function createPerksFixture(careerPageId: string, count: number) {
  const perks = []
  for (let i = 0; i < count; i++) {
    const perk = await createPerkFixture({
      careerPageId,
      icon: `icon-${i}`,
      title: `Perk ${i + 1}`,
      description: `Description for perk ${i + 1}`,
      order: i,
    })
    perks.push(perk)
  }
  return perks
}

/**
 * Get career page by organization ID
 */
export async function getCareerPageFixture(organizationId: string) {
  const prisma = getTestPrismaClient()

  return prisma.careerPage.findUnique({
    where: { organizationId },
    include: {
      organization: true,
      perks: {
        where: { deletedAt: null },
        orderBy: { order: "asc" },
      },
    },
  })
}
