import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { CreateEmailTemplateDto } from "../dtos/create-email-template.dto"
import { EmailTemplateQueryDto } from "../dtos/email-template-query.dto"
import { EmailTemplateDto, EmailTemplateWithDetailsDto } from "../dtos/email-template.dto"
import { UpdateEmailTemplateDto } from "../dtos/update-email-template.dto"
import { EmailTemplatesRepository } from "../repositories/email-templates.repository"
import { EmailTemplateEventsService } from "./email-template-events.service"
import { TemplateReferenceRegistry } from "./template-reference-registry"

@Injectable()
export class EmailTemplatesService {
  constructor(
    @Inject(getLoggerToken(EmailTemplatesService.name))
    private readonly logger: CrocovaLogger,
    private readonly templatesRepository: EmailTemplatesRepository,
    private readonly eventsService: EmailTemplateEventsService,
    private readonly templateReferenceRegistry: TemplateReferenceRegistry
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

    // Check if template is in use by any other entities
    const { canDelete, references } = await this.templateReferenceRegistry.canDelete(
      templateId,
      organizationId
    )

    if (!canDelete) {
      this.logger.warn("Attempted to delete template that is in use", {
        templateId,
        templateName: template.name,
        referenceCount: references.length,
        references: references.map((r) => ({ type: r.type, displayName: r.displayName })),
      })

      throw new ConflictException({
        message: `Cannot delete "${template.name}" - it is in use`,
        code: "TEMPLATE_IN_USE",
        references: references.map((r) => ({
          type: r.type,
          displayName: r.displayName,
        })),
      })
    }

    // Soft delete template
    await this.templatesRepository.softDelete(templateId)

    await this.eventsService.logDeleted(templateId, template.organizationId, deletedByUserId, {
      name: template.name,
    })

    return { success: true }
  }
}
