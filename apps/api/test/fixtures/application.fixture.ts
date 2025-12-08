import { ApplicationStatus } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"
import { createApplicantFixture } from "./applicant.fixture"

export interface CreateApplicationFixtureInput {
  jobPostingId: string
  organizationId: string
  applicantId?: string
  applicantEmail?: string
  applicantFirstName?: string
  status?: ApplicationStatus
  formResponses?: object
  resumeUrl?: string
  resumeFileName?: string
  coverLetter?: string
  internalNotes?: string
}

export async function createApplicationFixture(input: CreateApplicationFixtureInput) {
  const prisma = getTestPrismaClient()

  let applicantId = input.applicantId
  if (!applicantId) {
    const applicant = await createApplicantFixture({
      email: input.applicantEmail,
      firstName: input.applicantFirstName,
    })
    applicantId = applicant.id
  }

  return prisma.application.create({
    data: {
      id: generateId(),
      jobPostingId: input.jobPostingId,
      organizationId: input.organizationId,
      applicantId,
      status: input.status ?? ApplicationStatus.PENDING,
      formResponses: input.formResponses ?? {},
      resumeUrl: input.resumeUrl,
      resumeFileName: input.resumeFileName,
      coverLetter: input.coverLetter,
      internalNotes: input.internalNotes,
      submittedAt: new Date(),
    },
    include: {
      applicant: true,
      jobPosting: true,
    },
  })
}

export type ApplicationWithRelations = Awaited<ReturnType<typeof createApplicationFixture>>
