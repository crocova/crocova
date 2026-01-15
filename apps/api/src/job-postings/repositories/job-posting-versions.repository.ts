import { Injectable } from "@nestjs/common"
import { JobPosting, JobPostingVersion, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import {
  JobPostingVersionDto,
  JobPostingVersionListItemDto,
  LocationSnapshotDto,
  QuestionGroupReferenceSnapshotDto,
} from "../dtos/job-posting-version.dto"

type JobPostingForSnapshot = JobPosting & {
  locations?: {
    id: string
    cityId: string | null
    countryId: string
    isRemote: boolean
    city?: { id: string; name: string } | null
    country?: { id: string; name: string }
  }[]
  questionGroupReferences?: {
    id: string
    questionGroupId: string
    order: number
  }[]
}

type JobPostingVersionWithUser = JobPostingVersion & {
  user?: { name: string | null } | null
}

const MAX_VERSIONS = 30

@Injectable()
export class JobPostingVersionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // Transform Helpers
  // ============================================================================

  private toListItemDto(version: JobPostingVersionWithUser): JobPostingVersionListItemDto {
    return plainToInstance(
      JobPostingVersionListItemDto,
      {
        id: version.id,
        versionNumber: version.versionNumber,
        changeType: version.changeType,
        changeSummary: version.changeSummary,
        userId: version.userId,
        userName: version.user?.name,
        status: version.status,
        title: version.title,
        createdAt: version.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toDto(version: JobPostingVersionWithUser): JobPostingVersionDto {
    const locationsSnapshot = (version.locationsSnapshot as unknown as LocationSnapshotDto[]) || []
    const questionGroupReferencesSnapshot =
      (version.questionGroupReferencesSnapshot as unknown as QuestionGroupReferenceSnapshotDto[]) ||
      []

    return plainToInstance(
      JobPostingVersionDto,
      {
        id: version.id,
        jobPostingId: version.jobPostingId,
        organizationId: version.organizationId,
        versionNumber: version.versionNumber,
        status: version.status,
        title: version.title,
        description: version.description,
        internalNotes: version.internalNotes,
        departmentId: version.departmentId,
        fixedFields: version.fixedFields as Record<string, unknown>,
        fixedFieldsOrder: (version.fixedFieldsOrder as string[]) || [],
        customFields: (version.customFields as unknown[]) || [],
        previewLayout: version.previewLayout,
        fastTrack: version.fastTrack,
        locationsSnapshot,
        questionGroupReferencesSnapshot,
        changeType: version.changeType,
        changeSummary: version.changeSummary,
        userId: version.userId,
        userName: version.user?.name,
        createdAt: version.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  // ============================================================================
  // Create Version Snapshot
  // ============================================================================

  async create(
    jobPosting: JobPostingForSnapshot,
    changeType: "UPDATE" | "PUBLISH" | "CLOSE" | "DRAFT",
    userId?: string,
    changeSummary?: string
  ): Promise<JobPostingVersionDto> {
    // Get next version number (including soft-deleted to ensure unique version numbers)
    const lastVersion = await this.prisma.jobPostingVersion.findFirst({
      where: { jobPostingId: jobPosting.id },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true },
    })

    const versionNumber = (lastVersion?.versionNumber || 0) + 1

    // Create locations snapshot
    const locationsSnapshot = (jobPosting.locations || []).map((loc) => ({
      id: loc.id,
      cityId: loc.cityId,
      countryId: loc.countryId,
      isRemote: loc.isRemote,
      cityName: loc.city?.name ?? null,
      countryName: loc.country?.name ?? null,
    }))

    // Create question group references snapshot
    const questionGroupReferencesSnapshot = (jobPosting.questionGroupReferences || []).map(
      (ref) => ({
        questionGroupId: ref.questionGroupId,
        order: ref.order,
      })
    )

    const version = await this.prisma.jobPostingVersion.create({
      data: {
        jobPostingId: jobPosting.id,
        organizationId: jobPosting.organizationId,
        versionNumber,
        status: jobPosting.status,
        title: jobPosting.title,
        description: jobPosting.description,
        internalNotes: jobPosting.internalNotes,
        departmentId: jobPosting.departmentId,
        fixedFields: jobPosting.fixedFields as Prisma.InputJsonValue,
        fixedFieldsOrder: jobPosting.fixedFieldsOrder as Prisma.InputJsonValue,
        customFields: jobPosting.customFields as Prisma.InputJsonValue,
        previewLayout: jobPosting.previewLayout,
        fastTrack: jobPosting.fastTrack,
        locationsSnapshot: locationsSnapshot as Prisma.InputJsonValue,
        questionGroupReferencesSnapshot: questionGroupReferencesSnapshot as Prisma.InputJsonValue,
        changeType,
        changeSummary,
        userId,
      },
      include: {
        user: { select: { name: true } },
      },
    })

    return this.toDto(version)
  }

  // ============================================================================
  // Find Versions
  // ============================================================================

  async findByJobPostingId(
    jobPostingId: string,
    organizationId: string,
    limit = MAX_VERSIONS
  ): Promise<JobPostingVersionListItemDto[]> {
    const versions = await this.prisma.jobPostingVersion.findMany({
      where: { jobPostingId, organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        user: { select: { name: true } },
      },
    })

    return versions.map((v) => this.toListItemDto(v))
  }

  async findById(
    id: string,
    jobPostingId: string,
    organizationId: string
  ): Promise<JobPostingVersionDto | null> {
    const version = await this.prisma.jobPostingVersion.findFirst({
      where: { id, jobPostingId, organizationId, deletedAt: null },
      include: {
        user: { select: { name: true } },
      },
    })

    return version ? this.toDto(version) : null
  }

  // ============================================================================
  // Cleanup Old Versions
  // ============================================================================

  async cleanupOldVersions(jobPostingId: string, keepCount = MAX_VERSIONS): Promise<number> {
    // Find versions to keep (newest by keepCount, excluding soft-deleted)
    const versionsToKeep = await this.prisma.jobPostingVersion.findMany({
      where: { jobPostingId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: keepCount,
      select: { id: true },
    })

    const idsToKeep = versionsToKeep.map((v) => v.id)

    // Soft delete versions not in the keep list
    const result = await this.prisma.jobPostingVersion.updateMany({
      where: {
        jobPostingId,
        id: { notIn: idsToKeep },
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    })

    return result.count
  }
}
