import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

export interface CreateApplicantFixtureInput {
  email?: string
  firstName?: string
  lastName?: string
  phone?: string
}

export async function createApplicantFixture(input: CreateApplicantFixtureInput = {}) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  return prisma.applicant.create({
    data: {
      id: generateId(),
      email: input.email ?? `applicant-${uniqueSuffix}@example.com`,
      firstName: input.firstName ?? "Test",
      lastName: input.lastName ?? "Applicant",
      phone: input.phone,
    },
  })
}
