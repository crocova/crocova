import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common"
import { EmailTemplateStatus } from "@prisma/client"

import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { DEFAULT_EMAIL_TEMPLATES } from "../constants/default-templates"
import { CreateEmailTemplateDto } from "../dtos/create-email-template.dto"
import { EmailTemplateQueryDto } from "../dtos/email-template-query.dto"
import { EmailTemplateDto, EmailTemplateWithDetailsDto } from "../dtos/email-template.dto"
import { UpdateEmailTemplateDto } from "../dtos/update-email-template.dto"
import { EmailTemplatesRepository } from "../repositories/email-templates.repository"
import { EmailTemplateEventsService } from "./email-template-events.service"

@Injectable()
export class EmailTemplatesService {
  private readonly logger = new Logger(EmailTemplatesService.name)

  constructor(
    private readonly templatesRepository: EmailTemplatesRepository,
    private readonly eventsService: EmailTemplateEventsService
  ) {}

  async create(
    organizationId: string,
    createdByUserId: string,
    data: CreateEmailTemplateDto
  ): Promise<EmailTemplateDto> {
    // Check if template name already exists in this org
    const existing = await this.templatesRepository.findByName(organizationId, data.name)

    if (existing) {
      throw new BadRequestException("A template with this name already exists")
    }

    const template = await this.templatesRepository.create({
      organizationId,
      name: data.name,
      subject: data.subject,
      body: data.body,
      category: data.category,
      status: data.status,
      description: data.description,
      createdById: createdByUserId,
    })

    await this.eventsService.logCreated(template.id, organizationId, createdByUserId, {
      name: template.name,
    })

    return template
  }

  async findAll(
    organizationId: string,
    query: EmailTemplateQueryDto
  ): Promise<PaginatedResponseDto<EmailTemplateWithDetailsDto>> {
    const { data, total } = await this.templatesRepository.findAll(organizationId, query)
    const page = query.page ?? 1
    const limit = query.limit ?? 20

    return PaginatedResponseDto.create(data, total, page, limit)
  }

  async findById(templateId: string, organizationId: string): Promise<EmailTemplateWithDetailsDto> {
    const template = await this.templatesRepository.findById(templateId)

    if (!template) {
      throw new NotFoundException("Email template not found")
    }

    // Verify the template belongs to the specified organization
    if (template.organizationId !== organizationId) {
      throw new ForbiddenException("Template does not belong to this organization")
    }

    return template
  }

  async update(
    templateId: string,
    organizationId: string,
    updatedByUserId: string,
    data: UpdateEmailTemplateDto
  ): Promise<EmailTemplateDto> {
    const template = await this.templatesRepository.findById(templateId)

    if (!template) {
      throw new NotFoundException("Email template not found")
    }

    // Verify the template belongs to the specified organization
    if (template.organizationId !== organizationId) {
      throw new ForbiddenException("Template does not belong to this organization")
    }

    // Check for name uniqueness if name is being changed
    if (data.name && data.name !== template.name) {
      const existing = await this.templatesRepository.findByName(template.organizationId, data.name)

      if (existing) {
        throw new BadRequestException("A template with this name already exists")
      }
    }

    // Track status change separately
    const oldStatus = template.status
    const newStatus = data.status

    const updated = await this.templatesRepository.update(
      templateId,
      {
        name: data.name,
        subject: data.subject,
        body: data.body,
        category: data.category,
        status: data.status,
        description: data.description,
      },
      updatedByUserId
    )

    // Log status change if status was changed
    if (newStatus && oldStatus !== newStatus) {
      await this.eventsService.logStatusChanged(
        templateId,
        template.organizationId,
        updatedByUserId,
        oldStatus,
        newStatus
      )
    } else {
      // Log general update
      const changedFields = Object.keys(data).filter(
        (key) => data[key as keyof UpdateEmailTemplateDto] !== undefined
      )
      if (changedFields.length > 0) {
        await this.eventsService.logUpdated(
          templateId,
          template.organizationId,
          updatedByUserId,
          changedFields
        )
      }
    }

    return updated
  }

  async delete(
    templateId: string,
    organizationId: string,
    deletedByUserId: string
  ): Promise<{ success: boolean }> {
    const template = await this.templatesRepository.findById(templateId)

    if (!template) {
      throw new NotFoundException("Email template not found")
    }

    // Verify the template belongs to the specified organization
    if (template.organizationId !== organizationId) {
      throw new ForbiddenException("Template does not belong to this organization")
    }

    // Soft delete template
    await this.templatesRepository.softDelete(templateId)

    await this.eventsService.logDeleted(templateId, template.organizationId, deletedByUserId, {
      name: template.name,
    })

    return { success: true }
  }

  async getTemplateOrganizationId(templateId: string): Promise<string> {
    const organizationId = await this.templatesRepository.getOrganizationId(templateId)

    if (!organizationId) {
      throw new NotFoundException("Email template not found")
    }

    return organizationId
  }

  async publish(
    templateId: string,
    organizationId: string,
    userId: string
  ): Promise<EmailTemplateDto> {
    return this.update(templateId, organizationId, userId, {
      status: EmailTemplateStatus.PUBLISHED,
    })
  }

  async archive(
    templateId: string,
    organizationId: string,
    userId: string
  ): Promise<EmailTemplateDto> {
    return this.update(templateId, organizationId, userId, { status: EmailTemplateStatus.ARCHIVED })
  }

  async restore(
    templateId: string,
    organizationId: string,
    userId: string
  ): Promise<EmailTemplateDto> {
    return this.update(templateId, organizationId, userId, { status: EmailTemplateStatus.DRAFT })
  }

  /**
   * Seed default email templates for a new organization
   * Skips templates that already exist (by name)
   */
  async seedDefaultTemplates(organizationId: string, createdByUserId: string): Promise<void> {
    this.logger.log(`Seeding default email templates for organization ${organizationId}`)

    let createdCount = 0

    for (const template of DEFAULT_EMAIL_TEMPLATES) {
      try {
        // Check if template with this name already exists
        const existing = await this.templatesRepository.findByName(organizationId, template.name)

        if (existing) {
          this.logger.debug(`Template "${template.name}" already exists, skipping`)
          continue
        }

        await this.templatesRepository.create({
          organizationId,
          name: template.name,
          subject: template.subject,
          body: template.body,
          category: template.category,
          status: template.status,
          description: template.description,
          createdById: createdByUserId,
        })

        createdCount++
      } catch (error) {
        // Log error but continue with other templates
        this.logger.warn(`Failed to create template "${template.name}": ${error}`)
      }
    }

    this.logger.log(
      `Created ${createdCount} default email templates for organization ${organizationId}`
    )
  }
}
