import { Injectable } from "@nestjs/common"
import { JobQuestionGroup, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { AffectedJobDto, AffectedJobsResponseDto } from "../dtos/affected-jobs.dto"
import { JobQuestionGroupQueryDto } from "../dtos/job-question-group-query.dto"
import { JobQuestionGroupDto, JobQuestionGroupWithCreatorDto } from "../dtos/job-question-group.dto"
import { QuestionItemDto, QuestionItemInputDto } from "../dtos/question-item.dto"

type JobQuestionGroupWithRelations = JobQuestionGroup & {
  createdBy?: { id: string; name: string | null; email: string; image: string | null }
}

export interface JobQuestionGroupListResult {
  data: JobQuestionGroupWithCreatorDto[]
  total: number
  unfilteredTotal: number
}

@Injectable()
export class JobQuestionGroupsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(group: JobQuestionGroup): JobQuestionGroupDto {
    const questions = group.questions as unknown as QuestionItemDto[]
    return plainToInstance(
      JobQuestionGroupDto,
      {
        ...group,
        questions,
        questionCount: questions?.length ?? 0,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithCreatorDto(group: JobQuestionGroupWithRelations): JobQuestionGroupWithCreatorDto {
    const questions = group.questions as unknown as QuestionItemDto[]
    return plainToInstance(
      JobQuestionGroupWithCreatorDto,
      {
        ...group,
        questions,
        questionCount: questions?.length ?? 0,
        createdBy: group.createdBy
          ? plainToInstance(UserSummaryDto, group.createdBy, { excludeExtraneousValues: true })
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  private readonly groupInclude = {
    createdBy: {
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    },
  }

  async findById(groupId: string): Promise<JobQuestionGroupWithCreatorDto | null> {
    const group = await this.prisma.jobQuestionGroup.findUnique({
      where: { id: groupId, deletedAt: null },
      include: this.groupInclude,
    })

    return group ? this.toWithCreatorDto(group) : null
  }

  async findByName(organizationId: string, name: string): Promise<JobQuestionGroupDto | null> {
    const group = await this.prisma.jobQuestionGroup.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })

    return group ? this.toDto(group) : null
  }

  async findAll(
    organizationId: string,
    query: JobQuestionGroupQueryDto
  ): Promise<JobQuestionGroupListResult> {
    const { page = 1, limit = 20, search, sortBy = "createdAt", sortOrder = "desc" } = query

    const where: Prisma.JobQuestionGroupWhereInput = {
      organizationId,
      deletedAt: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    }

    const whereUnfiltered: Prisma.JobQuestionGroupWhereInput = {
      organizationId,
      deletedAt: null,
    }

    const [groups, total, unfilteredTotal] = await Promise.all([
      this.prisma.jobQuestionGroup.findMany({
        where,
        include: this.groupInclude,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.jobQuestionGroup.count({ where }),
      this.prisma.jobQuestionGroup.count({ where: whereUnfiltered }),
    ])

    return {
      data: groups.map((g) => this.toWithCreatorDto(g)),
      total,
      unfilteredTotal,
    }
  }

  async create(data: {
    organizationId: string
    name: string
    description?: string
    questions: QuestionItemInputDto[]
    createdById: string
  }): Promise<JobQuestionGroupDto> {
    const group = await this.prisma.jobQuestionGroup.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description ?? null,
        questions: data.questions as unknown as Prisma.JsonArray,
        createdById: data.createdById,
      },
    })

    return this.toDto(group)
  }

  async update(
    groupId: string,
    data: {
      name?: string
      description?: string | null
      questions?: QuestionItemInputDto[]
    }
  ): Promise<JobQuestionGroupDto> {
    const group = await this.prisma.jobQuestionGroup.update({
      where: { id: groupId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.questions !== undefined && {
          questions: data.questions as unknown as Prisma.JsonArray,
        }),
      },
    })

    return this.toDto(group)
  }

  async softDelete(groupId: string): Promise<void> {
    await this.prisma.jobQuestionGroup.update({
      where: { id: groupId },
      data: { deletedAt: new Date() },
    })
  }

  async findAffectedJobs(groupId: string): Promise<AffectedJobsResponseDto> {
    // Find all job postings that reference this question group
    const references = await this.prisma.jobPostingQuestionGroupReference.findMany({
      where: {
        questionGroupId: groupId,
        deletedAt: null,
      },
      include: {
        jobPosting: {
          select: {
            id: true,
            title: true,
            status: true,
            deletedAt: true,
          },
        },
      },
      orderBy: {
        jobPosting: {
          title: "asc",
        },
      },
    })

    // Filter out deleted job postings and map to DTOs
    const jobs = references
      .filter((ref) => ref.jobPosting.deletedAt === null)
      .map((ref) =>
        plainToInstance(
          AffectedJobDto,
          {
            id: ref.jobPosting.id,
            title: ref.jobPosting.title,
            status: ref.jobPosting.status,
          },
          { excludeExtraneousValues: true }
        )
      )

    return plainToInstance(
      AffectedJobsResponseDto,
      {
        totalCount: jobs.length,
        jobs,
      },
      { excludeExtraneousValues: true }
    )
  }

  async getOrgSlug(organizationId: string): Promise<string | null> {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId, deletedAt: null },
      select: { slug: true },
    })

    return organization?.slug || null
  }
}
