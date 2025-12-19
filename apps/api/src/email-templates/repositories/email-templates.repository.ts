import { Injectable } from "@nestjs/common"
import { EmailTemplate, EmailTemplateCategory, EmailTemplateStatus, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { EmailTemplateQueryDto } from "../dtos/email-template-query.dto"
import {
  EmailTemplateDto,
  EmailTemplateSummaryDto,
  EmailTemplateWithDetailsDto,
} from "../dtos/email-template.dto"
import { extractVariables } from "../utils/variable-extractor"

type EmailTemplateWithRelations = EmailTemplate & {
  createdBy?: { id: string; name: string | null; email: string; image: string | null }
  updatedBy?: { id: string; name: string | null; email: string; image: string | null } | null
  _count?: { usages: number }
  usages?: { sentAt: Date }[]
}

export interface EmailTemplateListResult {
  data: EmailTemplateWithDetailsDto[]
  total: number
}

@Injectable()
export class EmailTemplatesRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(template: EmailTemplate): EmailTemplateDto {
    return plainToInstance(EmailTemplateDto, template, { excludeExtraneousValues: true })
  }

  private toSummaryDto(template: EmailTemplate): EmailTemplateSummaryDto {
    return plainToInstance(EmailTemplateSummaryDto, template, { excludeExtraneousValues: true })
  }

  private toWithDetailsDto(template: EmailTemplateWithRelations): EmailTemplateWithDetailsDto {
    // Get the most recent usage sentAt
    const lastSentAt =
      template.usages && template.usages.length > 0 ? template.usages[0].sentAt : null

    return plainToInstance(
      EmailTemplateWithDetailsDto,
      {
        ...template,
        usageCount: template._count?.usages ?? 0,
        lastSentAt,
        createdBy: template.createdBy
          ? plainToInstance(UserSummaryDto, template.createdBy, { excludeExtraneousValues: true })
          : undefined,
        updatedBy: template.updatedBy
          ? plainToInstance(UserSummaryDto, template.updatedBy, { excludeExtraneousValues: true })
          : null,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(templateId: string): Promise<EmailTemplateWithDetailsDto | null> {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id: templateId, deletedAt: null },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { usages: true },
        },
        usages: {
          select: { sentAt: true },
          orderBy: { sentAt: "desc" },
          take: 1,
        },
      },
    })

    return template ? this.toWithDetailsDto(template) : null
  }

  async findByName(organizationId: string, name: string): Promise<EmailTemplateDto | null> {
    const template = await this.prisma.emailTemplate.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })

    return template ? this.toDto(template) : null
  }

  private readonly templateInclude = {
    createdBy: {
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    },
    updatedBy: {
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    },
    _count: {
      select: { usages: true },
    },
    usages: {
      select: { sentAt: true },
      orderBy: { sentAt: "desc" as const },
      take: 1,
    },
  }

  async findAll(
    organizationId: string,
    query: EmailTemplateQueryDto
  ): Promise<EmailTemplateListResult> {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      category,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = query

    const where: Prisma.EmailTemplateWhereInput = {
      organizationId,
      deletedAt: null,
      ...(status && { status }),
      ...(category && { category }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { subject: { contains: search, mode: "insensitive" } },
        ],
      }),
    }

    // Handle lastSentAt sorting with raw SQL (computed field from relation)
    if (sortBy === "lastSentAt") {
      return this.findAllWithLastSentAtSort(where, page, limit, sortOrder, status, category, search)
    }

    // Handle usageCount sorting with Prisma's native _count ordering
    // For regular fields, use standard ordering
    const orderBy =
      sortBy === "usageCount" ? { usages: { _count: sortOrder } } : { [sortBy]: sortOrder }

    const [templates, total] = await Promise.all([
      this.prisma.emailTemplate.findMany({
        where,
        include: this.templateInclude,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.emailTemplate.count({ where }),
    ])

    return {
      data: templates.map((t) => this.toWithDetailsDto(t)),
      total,
    }
  }

  /**
   * Handles sorting by lastSentAt using raw SQL.
   * lastSentAt is a computed field (MAX of email_template_usages.sent_at per template)
   * so we need raw SQL to sort properly at the database level.
   */
  private async findAllWithLastSentAtSort(
    where: Prisma.EmailTemplateWhereInput,
    page: number,
    limit: number,
    sortOrder: "asc" | "desc",
    status?: string,
    category?: string,
    search?: string
  ): Promise<EmailTemplateListResult> {
    const organizationId = where.organizationId as string
    const offset = (page - 1) * limit
    const orderDirection = sortOrder.toUpperCase()
    const nullsPosition = sortOrder === "desc" ? "NULLS LAST" : "NULLS FIRST"

    // Build dynamic WHERE conditions for the raw SQL
    const conditions: string[] = [`et.organization_id = $1`, `et.deleted_at IS NULL`]
    const params: (string | number)[] = [organizationId]
    let paramIndex = 2

    if (status) {
      conditions.push(`et.status = $${paramIndex}`)
      params.push(status)
      paramIndex++
    }

    if (category) {
      conditions.push(`et.category = $${paramIndex}`)
      params.push(category)
      paramIndex++
    }

    if (search) {
      conditions.push(`(et.name ILIKE $${paramIndex} OR et.subject ILIKE $${paramIndex})`)
      params.push(`%${search}%`)
      paramIndex++
    }

    const whereClause = conditions.join(" AND ")

    // Get sorted template IDs using raw SQL
    const sortedIdsQuery = `
      SELECT et.id
      FROM email_templates et
      LEFT JOIN (
        SELECT template_id, MAX(sent_at) as last_sent_at
        FROM email_template_usages
        WHERE deleted_at IS NULL
        GROUP BY template_id
      ) etu ON et.id = etu.template_id
      WHERE ${whereClause}
      ORDER BY etu.last_sent_at ${orderDirection} ${nullsPosition}
      OFFSET $${paramIndex} LIMIT $${paramIndex + 1}
    `
    params.push(offset, limit)

    // Count query
    const countQuery = `
      SELECT COUNT(*)::int as count
      FROM email_templates et
      WHERE ${whereClause}
    `
    const countParams = params.slice(0, paramIndex - 1) // Exclude offset and limit

    // Execute both queries
    const [sortedIds, countResult] = await Promise.all([
      this.prisma.$queryRawUnsafe<{ id: string }[]>(sortedIdsQuery, ...params),
      this.prisma.$queryRawUnsafe<{ count: number }[]>(countQuery, ...countParams),
    ])

    const total = countResult[0]?.count ?? 0

    if (sortedIds.length === 0) {
      return { data: [], total }
    }

    // Fetch full templates by IDs
    const templates = await this.prisma.emailTemplate.findMany({
      where: { id: { in: sortedIds.map((r) => r.id) } },
      include: this.templateInclude,
    })

    // Preserve the sorted order from raw SQL
    const idOrder = new Map<string, number>(sortedIds.map((r, i) => [r.id, i]))
    templates.sort((a, b) => {
      const orderA = idOrder.get(a.id) ?? 0
      const orderB = idOrder.get(b.id) ?? 0
      return orderA - orderB
    })

    return {
      data: templates.map((t) => this.toWithDetailsDto(t)),
      total,
    }
  }

  async create(data: {
    organizationId: string
    name: string
    subject: string
    body: string
    category?: EmailTemplateCategory
    status?: EmailTemplateStatus
    description?: string
    createdById: string
  }): Promise<EmailTemplateDto> {
    const variables = extractVariables(data.subject, data.body)

    const template = await this.prisma.emailTemplate.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        subject: data.subject,
        body: data.body,
        category: data.category ?? EmailTemplateCategory.CUSTOM,
        status: data.status ?? EmailTemplateStatus.PUBLISHED,
        description: data.description ?? null,
        variables,
        createdById: data.createdById,
      },
    })

    return this.toDto(template)
  }

  async update(
    templateId: string,
    data: {
      name?: string
      subject?: string
      body?: string
      category?: EmailTemplateCategory
      status?: EmailTemplateStatus
      description?: string | null
    },
    updatedById: string
  ): Promise<EmailTemplateDto> {
    // If subject or body is being updated, we need to re-extract variables
    let variables: string[] | undefined
    if (data.subject !== undefined || data.body !== undefined) {
      // Fetch current template to get existing subject/body if not provided
      const existing = await this.prisma.emailTemplate.findUnique({
        where: { id: templateId },
        select: { subject: true, body: true },
      })
      if (existing) {
        const newSubject = data.subject ?? existing.subject
        const newBody = data.body ?? existing.body
        variables = extractVariables(newSubject, newBody)
      }
    }

    const template = await this.prisma.emailTemplate.update({
      where: { id: templateId },
      data: {
        ...data,
        ...(variables !== undefined && { variables }),
        updatedById,
      },
    })

    return this.toDto(template)
  }

  async softDelete(templateId: string): Promise<void> {
    await this.prisma.emailTemplate.update({
      where: { id: templateId },
      data: { deletedAt: new Date() },
    })
  }
}
