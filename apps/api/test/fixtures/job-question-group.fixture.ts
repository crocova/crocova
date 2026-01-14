import { Prisma } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"
import { createOrganizationFixture } from "./organization.fixture"

/**
 * Question types supported by the system
 */
export type QuestionType = "TEXT" | "TEXTAREA" | "RADIO" | "DROPDOWN"

export interface QuestionOptionInput {
  id: string
  label: string
  value: string
  order?: number
}

export interface QuestionInput {
  id?: string
  type: QuestionType
  label: string
  placeholder?: string
  required: boolean
  options?: QuestionOptionInput[]
  order?: number
}

export interface CreateJobQuestionGroupFixtureInput {
  organizationId?: string
  createdById?: string
  name?: string
  description?: string
  questions?: QuestionInput[]
}

/**
 * Generate a unique question ID (matches service implementation)
 */
function generateQuestionId(): string {
  return `q-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

/**
 * Default questions for a basic application form
 */
function getDefaultQuestions(): QuestionInput[] {
  return [
    {
      id: generateQuestionId(),
      type: "TEXT",
      label: "What is your expected salary?",
      placeholder: "e.g., $80,000 - $100,000",
      required: false,
      order: 0,
    },
    {
      id: generateQuestionId(),
      type: "TEXTAREA",
      label: "Why are you interested in this position?",
      placeholder: "Tell us about your motivation...",
      required: true,
      order: 1,
    },
  ]
}

/**
 * Create a job question group in the test database
 */
export async function createJobQuestionGroupFixture(
  input: CreateJobQuestionGroupFixtureInput = {}
) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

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
    if (!org) {
      throw new Error(`Organization with id ${organizationId} not found in fixture setup`)
    }
    createdById = org.ownerId
  }

  const questions = input.questions ?? getDefaultQuestions()

  // Ensure all questions have IDs
  const questionsWithIds = questions.map((q, index) => ({
    ...q,
    id: q.id ?? generateQuestionId(),
    order: q.order ?? index,
  }))

  return prisma.jobQuestionGroup.create({
    data: {
      id: generateId(),
      organizationId,
      name: input.name ?? `Question Group ${uniqueSuffix}`,
      description: input.description ?? "Test question group for E2E tests",
      questions: questionsWithIds as unknown as Prisma.InputJsonValue,
      createdById,
    },
    include: {
      organization: true,
      createdBy: true,
    },
  })
}

/**
 * Create a question group with RADIO and DROPDOWN questions
 * Useful for testing option validation
 */
export async function createJobQuestionGroupWithOptionsFixture(
  input: Omit<CreateJobQuestionGroupFixtureInput, "questions"> = {}
) {
  const questions: QuestionInput[] = [
    {
      id: generateQuestionId(),
      type: "RADIO",
      label: "What is your work authorization status?",
      required: true,
      order: 0,
      options: [
        { id: "opt-1", label: "US Citizen", value: "us_citizen", order: 0 },
        { id: "opt-2", label: "Permanent Resident", value: "permanent_resident", order: 1 },
        { id: "opt-3", label: "Work Visa", value: "work_visa", order: 2 },
        { id: "opt-4", label: "Other", value: "other", order: 3 },
      ],
    },
    {
      id: generateQuestionId(),
      type: "DROPDOWN",
      label: "How did you hear about us?",
      required: false,
      order: 1,
      options: [
        { id: "opt-5", label: "LinkedIn", value: "linkedin", order: 0 },
        { id: "opt-6", label: "Indeed", value: "indeed", order: 1 },
        { id: "opt-7", label: "Company Website", value: "website", order: 2 },
        { id: "opt-8", label: "Referral", value: "referral", order: 3 },
      ],
    },
  ]

  return createJobQuestionGroupFixture({
    ...input,
    questions,
  })
}

/**
 * Link a question group to a job posting (creates a reference)
 * Used for testing the affected-jobs endpoint
 */
export async function addQuestionGroupToJobPostingFixture(
  jobPostingId: string,
  questionGroupId: string,
  order: number = 0
) {
  const prisma = getTestPrismaClient()

  return prisma.jobPostingQuestionGroupReference.create({
    data: {
      id: generateId(),
      jobPostingId,
      questionGroupId,
      order,
    },
    include: {
      jobPosting: true,
      questionGroup: true,
    },
  })
}

/**
 * Create multiple question groups for pagination testing
 */
export async function createJobQuestionGroupsFixture(
  organizationId: string,
  createdById: string,
  count: number
) {
  const groups = await Promise.all(
    Array.from({ length: count }).map((_, index) =>
      createJobQuestionGroupFixture({
        organizationId,
        createdById,
        name: `Question Group ${String(index + 1).padStart(2, "0")}`,
        description: `Description for group ${index + 1}`,
      })
    )
  )

  return groups
}
