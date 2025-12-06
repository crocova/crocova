import { randomBytes } from "crypto"

import { JobPostingStatus, PreviewLayout } from "@prisma/client"

import { getTestPrismaClient } from "../utils/test-prisma"
import { createDepartmentFixture } from "./department.fixture"
import { ensureTestCountryFixture } from "./location.fixture"
import { createOrganizationFixture } from "./organization.fixture"

export interface CreateJobPostingFixtureInput {
  organizationId?: string
  departmentId?: string
  createdById?: string
  title?: string
  description?: string
  status?: JobPostingStatus
  locations?: { cityId?: number; countryId: number; isRemote?: boolean }[]
}

/**
 * Generate a job posting ID (24-char hex string)
 */
function generateId(): string {
  return randomBytes(12).toString("hex")
}

/**
 * Create a job posting in the test database
 */
export async function createJobPostingFixture(input: CreateJobPostingFixtureInput = {}) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  // Ensure test country exists
  const testCountry = await ensureTestCountryFixture()

  // Create org if not provided
  let organizationId = input.organizationId
  let createdById = input.createdById

  if (!organizationId) {
    const org = await createOrganizationFixture()
    organizationId = org.id
    createdById = createdById ?? org.ownerId
  }

  if (!createdById) {
    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
    })
    createdById = org!.ownerId
  }

  const jobPostingId = generateId()
  const locations = input.locations ?? [{ countryId: testCountry.id, isRemote: false }]

  return prisma.jobPosting.create({
    data: {
      id: jobPostingId,
      organizationId,
      departmentId: input.departmentId,
      title: input.title ?? `Test Job Posting ${uniqueSuffix}`,
      description: input.description ?? "This is a test job posting description for E2E tests.",
      status: input.status ?? JobPostingStatus.DRAFT,
      fixedFields: {},
      fixedFieldsOrder: [],
      customFields: [],
      previewLayout: PreviewLayout.CLASSIC,
      fastTrack: false,
      createdById,
      locations: {
        create: locations.map((loc) => ({
          id: generateId(),
          cityId: loc.cityId,
          countryId: loc.countryId,
          isRemote: loc.isRemote ?? false,
        })),
      },
    },
    include: {
      organization: true,
      department: true,
      createdBy: true,
      locations: {
        include: {
          country: true,
          city: true,
        },
      },
    },
  })
}

/**
 * Create a job posting with a department
 */
export async function createJobPostingWithDepartmentFixture(
  input: Omit<CreateJobPostingFixtureInput, "departmentId"> & { departmentName?: string } = {}
) {
  // Create org if not provided
  let organizationId = input.organizationId

  if (!organizationId) {
    const org = await createOrganizationFixture()
    organizationId = org.id
  }

  // Create department
  const department = await createDepartmentFixture({
    organizationId,
    name: input.departmentName,
  })

  return createJobPostingFixture({
    ...input,
    organizationId,
    departmentId: department.id,
  })
}

/**
 * Create multiple job postings for an organization
 */
export async function createJobPostingsFixture(
  organizationId: string,
  createdById: string,
  count: number
) {
  const jobPostings = await Promise.all(
    Array.from({ length: count }).map((_, index) =>
      createJobPostingFixture({
        organizationId,
        createdById,
        title: `Job Posting ${index + 1}`,
      })
    )
  )

  return jobPostings
}

/**
 * Add a location to an existing job posting
 */
export async function addJobPostingLocationFixture(
  jobPostingId: string,
  location: { cityId?: number; countryId: number; isRemote?: boolean }
) {
  const prisma = getTestPrismaClient()

  return prisma.jobPostingLocation.create({
    data: {
      id: generateId(),
      jobPostingId,
      cityId: location.cityId,
      countryId: location.countryId,
      isRemote: location.isRemote ?? false,
    },
    include: {
      country: true,
      city: true,
    },
  })
}
