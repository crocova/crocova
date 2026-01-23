import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { CreateInterviewTemplateDto } from "../dtos/create-interview-template.dto"
import {
  InterviewTemplateDto,
  InterviewTemplateWithDetailsDto,
} from "../dtos/interview-template.dto"
import { UpdateInterviewTemplateDto } from "../dtos/update-interview-template.dto"
import { InterviewTemplatesRepository } from "../repositories/interview-templates.repository"

@Injectable()
export class InterviewTemplatesService {
  constructor(
    @Inject(getLoggerToken(InterviewTemplatesService.name))
    private readonly logger: CrocovaLogger,
    private readonly interviewTemplatesRepository: InterviewTemplatesRepository
  ) {}

  async create(
    organizationId: string,
    userId: string,
    data: CreateInterviewTemplateDto
  ): Promise<InterviewTemplateDto> {
    // Check for duplicate name
    const existing = await this.interviewTemplatesRepository.findByName(organizationId, data.name)
    if (existing) {
      throw new BadRequestException("An interview template with this name already exists")
    }

    // Validate interviewer slots match count
    if (data.interviewerSlots.length !== data.interviewerCount) {
      throw new BadRequestException(
        `Number of interviewer slots (${data.interviewerSlots.length}) must match interviewer count (${data.interviewerCount})`
      )
    }

    const template = await this.interviewTemplatesRepository.create({
      organizationId,
      createdById: userId,
      ...data,
    })

    this.logger.log("Interview template created", {
      organizationId,
      templateId: template.id,
      name: data.name,
    })

    return template
  }

  async findAll(organizationId: string): Promise<InterviewTemplateWithDetailsDto[]> {
    return this.interviewTemplatesRepository.findAll(organizationId)
  }

  async findById(id: string, organizationId: string): Promise<InterviewTemplateWithDetailsDto> {
    const template = await this.interviewTemplatesRepository.findByIdWithDetails(id, organizationId)
    if (!template) {
      throw new NotFoundException("Interview template not found")
    }
    return template
  }

  async update(
    id: string,
    organizationId: string,
    data: UpdateInterviewTemplateDto
  ): Promise<InterviewTemplateDto> {
    // Verify template exists and belongs to organization
    const existing = await this.interviewTemplatesRepository.findByIdWithDetails(id, organizationId)
    if (!existing) {
      throw new NotFoundException("Interview template not found")
    }

    // Check for duplicate name (if name is being changed)
    if (data.name && data.name !== existing.name) {
      const duplicate = await this.interviewTemplatesRepository.findByName(
        organizationId,
        data.name
      )
      if (duplicate) {
        throw new BadRequestException("An interview template with this name already exists")
      }
    }

    // Validate interviewer slots match count (if both are provided)
    const interviewerCount = data.interviewerCount ?? existing.interviewerCount
    const interviewerSlots = data.interviewerSlots ?? existing.interviewerSlots
    if (interviewerSlots.length !== interviewerCount) {
      throw new BadRequestException(
        `Number of interviewer slots (${interviewerSlots.length}) must match interviewer count (${interviewerCount})`
      )
    }

    const template = await this.interviewTemplatesRepository.update(id, organizationId, data)

    this.logger.log("Interview template updated", {
      organizationId,
      templateId: id,
    })

    return template
  }

  async delete(id: string, organizationId: string): Promise<void> {
    // Verify template exists and belongs to organization
    const existing = await this.interviewTemplatesRepository.findByIdWithDetails(id, organizationId)
    if (!existing) {
      throw new NotFoundException("Interview template not found")
    }

    await this.interviewTemplatesRepository.softDelete(id, organizationId)

    this.logger.log("Interview template deleted", {
      organizationId,
      templateId: id,
    })
  }

  async duplicate(
    id: string,
    organizationId: string,
    userId: string,
    newName?: string
  ): Promise<InterviewTemplateDto> {
    // Verify template exists and belongs to organization
    const existing = await this.interviewTemplatesRepository.findByIdWithDetails(id, organizationId)
    if (!existing) {
      throw new NotFoundException("Interview template not found")
    }

    // Generate new name if not provided
    const baseName = newName || `${existing.name} (Copy)`

    // Ensure name is unique
    let uniqueName = baseName
    let counter = 1
    while (await this.interviewTemplatesRepository.findByName(organizationId, uniqueName)) {
      uniqueName = `${baseName} ${counter}`
      counter++
    }

    const template = await this.interviewTemplatesRepository.duplicate(
      id,
      organizationId,
      userId,
      uniqueName
    )

    this.logger.log("Interview template duplicated", {
      organizationId,
      originalTemplateId: id,
      newTemplateId: template.id,
    })

    return template
  }
}
