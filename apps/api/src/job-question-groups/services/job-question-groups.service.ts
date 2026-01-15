import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { QuestionGroupChangedEvent } from "../../common/cache/events/public-cache.events"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { AffectedJobsResponseDto } from "../dtos/affected-jobs.dto"
import { CreateJobQuestionGroupDto } from "../dtos/create-job-question-group.dto"
import { JobQuestionGroupQueryDto } from "../dtos/job-question-group-query.dto"
import { JobQuestionGroupDto, JobQuestionGroupWithCreatorDto } from "../dtos/job-question-group.dto"
import { QuestionItemInputDto } from "../dtos/question-item.dto"
import { UpdateJobQuestionGroupDto } from "../dtos/update-job-question-group.dto"
import { JobQuestionGroupsRepository } from "../repositories/job-question-groups.repository"

// Generate a unique ID for questions within a group (not database IDs)
function generateQuestionId(): string {
  return `q-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

@Injectable()
export class JobQuestionGroupsService {
  constructor(
    @Inject(getLoggerToken(JobQuestionGroupsService.name))
    private readonly logger: CrocovaLogger,
    private readonly repository: JobQuestionGroupsRepository,
    private readonly eventEmitter: EventEmitter2
  ) {}

  private validateQuestions(questions: QuestionItemInputDto[]): QuestionItemInputDto[] {
    return questions.map((question, index) => {
      // Validate options for RADIO/DROPDOWN types
      if (
        (question.type === "RADIO" || question.type === "DROPDOWN") &&
        (!question.options || question.options.length === 0)
      ) {
        throw new BadRequestException(
          `Options are required for RADIO and DROPDOWN question types (question ${index + 1})`
        )
      }

      // Ensure each question has an ID
      return {
        ...question,
        id: question.id || generateQuestionId(),
        order: question.order ?? index,
      }
    })
  }

  async create(
    organizationId: string,
    createdByUserId: string,
    data: CreateJobQuestionGroupDto
  ): Promise<JobQuestionGroupDto> {
    // Check if group name already exists in this org
    const existing = await this.repository.findByName(organizationId, data.name)

    if (existing) {
      throw new BadRequestException("A question group with this name already exists")
    }

    // Validate and process questions
    const validatedQuestions = this.validateQuestions(data.questions)

    const group = await this.repository.create({
      organizationId,
      name: data.name,
      description: data.description,
      questions: validatedQuestions,
      createdById: createdByUserId,
    })

    this.logger.log("Job question group created", {
      organizationId,
      groupId: group.id,
      name: data.name,
      questionCount: validatedQuestions.length,
    })

    return group
  }

  async findAll(
    organizationId: string,
    query: JobQuestionGroupQueryDto
  ): Promise<PaginatedResponseDto<JobQuestionGroupWithCreatorDto>> {
    const { data, total, unfilteredTotal } = await this.repository.findAll(organizationId, query)
    const page = query.page ?? 1
    const limit = query.limit ?? 20

    return PaginatedResponseDto.create(data, total, page, limit, unfilteredTotal)
  }

  async findById(groupId: string, organizationId: string): Promise<JobQuestionGroupWithCreatorDto> {
    const group = await this.repository.findById(groupId)

    if (!group) {
      throw new NotFoundException("Question group not found")
    }

    // Verify the group belongs to the specified organization
    if (group.organizationId !== organizationId) {
      throw new ForbiddenException("Question group does not belong to this organization")
    }

    return group
  }

  async update(
    groupId: string,
    organizationId: string,
    data: UpdateJobQuestionGroupDto
  ): Promise<JobQuestionGroupDto> {
    const group = await this.repository.findById(groupId)

    if (!group) {
      throw new NotFoundException("Question group not found")
    }

    // Verify the group belongs to the specified organization
    if (group.organizationId !== organizationId) {
      throw new ForbiddenException("Question group does not belong to this organization")
    }

    // Check for name uniqueness if name is being changed
    if (data.name && data.name !== group.name) {
      const existing = await this.repository.findByName(organizationId, data.name)

      if (existing) {
        throw new BadRequestException("A question group with this name already exists")
      }
    }

    // Validate questions if provided
    let validatedQuestions: QuestionItemInputDto[] | undefined
    if (data.questions) {
      validatedQuestions = this.validateQuestions(data.questions)
    }

    const updated = await this.repository.update(groupId, {
      name: data.name,
      description: data.description,
      questions: validatedQuestions,
    })

    this.logger.log("Job question group updated", {
      organizationId,
      groupId,
      questionCount: validatedQuestions?.length ?? group.questionCount,
    })

    // Emit cache invalidation event for affected job postings
    await this.emitCacheInvalidationForAffectedJobs(groupId, organizationId)

    return updated
  }

  async delete(groupId: string, organizationId: string): Promise<{ success: boolean }> {
    const group = await this.repository.findById(groupId)

    if (!group) {
      throw new NotFoundException("Question group not found")
    }

    // Verify the group belongs to the specified organization
    if (group.organizationId !== organizationId) {
      throw new ForbiddenException("Question group does not belong to this organization")
    }

    // Soft delete - questions are copied to job postings, so no reference check needed
    await this.repository.softDelete(groupId)

    this.logger.log("Job question group deleted", {
      organizationId,
      groupId,
      name: group.name,
    })

    return { success: true }
  }

  async getAffectedJobs(groupId: string, organizationId: string): Promise<AffectedJobsResponseDto> {
    const group = await this.repository.findById(groupId)

    if (!group) {
      throw new NotFoundException("Question group not found")
    }

    // Verify the group belongs to the specified organization
    if (group.organizationId !== organizationId) {
      throw new ForbiddenException("Question group does not belong to this organization")
    }

    return this.repository.findAffectedJobs(groupId)
  }

  private async emitCacheInvalidationForAffectedJobs(
    groupId: string,
    organizationId: string
  ): Promise<void> {
    const affected = await this.repository.findAffectedJobs(groupId)

    // Only emit for published job postings (they're the ones cached on public endpoints)
    const affectedJobIds = affected.jobs
      .filter((job) => job.status === "PUBLISHED")
      .map((job) => job.id)

    if (affectedJobIds.length > 0) {
      const orgSlug = await this.repository.getOrgSlug(organizationId)
      if (orgSlug) {
        this.eventEmitter.emit(
          QuestionGroupChangedEvent.eventName,
          new QuestionGroupChangedEvent(groupId, organizationId, orgSlug, affectedJobIds)
        )
      }
    }
  }
}
