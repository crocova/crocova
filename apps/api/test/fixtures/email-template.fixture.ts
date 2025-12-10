import { EmailTemplateCategory, EmailTemplateStatus } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

export interface CreateEmailTemplateFixtureInput {
  organizationId: string
  createdById: string
  name?: string
  subject?: string
  body?: string
  category?: EmailTemplateCategory
  status?: EmailTemplateStatus
  description?: string
  variables?: string[]
}

export async function createEmailTemplateFixture(input: CreateEmailTemplateFixtureInput) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  return prisma.emailTemplate.create({
    data: {
      id: generateId(),
      organizationId: input.organizationId,
      createdById: input.createdById,
      name: input.name ?? `Test Template ${uniqueSuffix}`,
      subject: input.subject ?? "Test Subject {{applicantName}}",
      body: input.body ?? "<p>Hello {{applicantName}}</p>",
      category: input.category ?? EmailTemplateCategory.CUSTOM,
      status: input.status ?? EmailTemplateStatus.PUBLISHED,
      description: input.description,
      variables: input.variables ?? ["applicantName"],
    },
    include: {
      createdBy: true,
      organization: true,
    },
  })
}

export type EmailTemplateWithRelations = Awaited<ReturnType<typeof createEmailTemplateFixture>>
