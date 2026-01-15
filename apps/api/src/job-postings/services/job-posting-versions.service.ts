import { Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JobPostingVersionDto, JobPostingVersionListItemDto } from "../dtos/job-posting-version.dto"
import { JobPostingWithDetailsDto } from "../dtos/job-posting.dto"
import { JobPostingVersionsRepository } from "../repositories/job-posting-versions.repository"
import { JobPostingsRepository } from "../repositories/job-postings.repository"

const MAX_VERSIONS = 30

type VersionChangeType = "UPDATE" | "PUBLISH" | "CLOSE" | "DRAFT"

@Injectable()
export class JobPostingVersionsService {
  constructor(
    @Inject(getLoggerToken(JobPostingVersionsService.name))
    private readonly logger: CrocovaLogger,
    private readonly jobPostingsRepository: JobPostingsRepository,
    private readonly versionsRepository: JobPostingVersionsRepository
  ) {}

  // ============================================================================
  // Create Version (called before updates)
  // ============================================================================

  async createVersion(
    jobPostingId: string,
    organizationId: string,
    changeType: VersionChangeType,
    userId?: string,
    changeSummary?: string
  ): Promise<JobPostingVersionDto> {
    // Get current job posting with all relations
    const jobPosting = await this.jobPostingsRepository.findRawWithRelations(
      jobPostingId,
      organizationId
    )

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    // Create version snapshot
    const version = await this.versionsRepository.create(
      jobPosting,
      changeType,
      userId,
      changeSummary
    )

    this.logger.log("Job posting version created", {
      organizationId,
      jobPostingId,
      versionId: version.id,
      versionNumber: version.versionNumber,
      changeType,
    })

    // Cleanup old versions (keep only MAX_VERSIONS)
    const deletedCount = await this.versionsRepository.cleanupOldVersions(
      jobPostingId,
      MAX_VERSIONS
    )

    if (deletedCount > 0) {
      this.logger.log("Old job posting versions cleaned up", {
        jobPostingId,
        deletedCount,
      })
    }

    return version
  }

  // ============================================================================
  // List Versions
  // ============================================================================

  async getVersions(
    jobPostingId: string,
    organizationId: string
  ): Promise<JobPostingVersionListItemDto[]> {
    // Verify job posting exists
    const exists = await this.jobPostingsRepository.findById(jobPostingId, organizationId)
    if (!exists) {
      throw new NotFoundException("Job posting not found")
    }

    return this.versionsRepository.findByJobPostingId(jobPostingId, organizationId, MAX_VERSIONS)
  }

  // ============================================================================
  // Restore from Version
  // ============================================================================

  async restoreVersion(
    jobPostingId: string,
    organizationId: string,
    versionId: string,
    userId?: string
  ): Promise<JobPostingWithDetailsDto> {
    // Get the version to restore
    const version = await this.versionsRepository.findById(versionId, jobPostingId, organizationId)

    if (!version) {
      throw new NotFoundException("Version not found")
    }

    // First, save current state as a new version before restoring
    await this.createVersion(
      jobPostingId,
      organizationId,
      "UPDATE",
      userId,
      `State before restoring version ${version.versionNumber}`
    )

    // Restore job posting fields (excluding status - status is NOT restored for safety)
    // Note: We explicitly pass null for nullable fields when the version has null,
    // rather than undefined which would mean "don't update this field"
    await this.jobPostingsRepository.update(jobPostingId, organizationId, {
      title: version.title,
      description: version.description,
      internalNotes: version.internalNotes,
      departmentId: version.departmentId,
      fixedFields: version.fixedFields,
      fixedFieldsOrder: version.fixedFieldsOrder,
      customFields: version.customFields,
      previewLayout: version.previewLayout,
      fastTrack: version.fastTrack,
      updatedById: userId,
    })

    // Restore locations from snapshot
    const locationsToRestore = version.locationsSnapshot.map((loc) => ({
      cityId: loc.cityId ?? undefined,
      countryId: loc.countryId,
      isRemote: loc.isRemote,
    }))
    await this.jobPostingsRepository.replaceLocations(jobPostingId, locationsToRestore)

    // Restore question group references from snapshot
    const refsToRestore = version.questionGroupReferencesSnapshot.map((ref) => ({
      questionGroupId: ref.questionGroupId,
      order: ref.order,
    }))
    await this.jobPostingsRepository.replaceQuestionGroupReferences(jobPostingId, refsToRestore)

    this.logger.log("Job posting restored from version", {
      organizationId,
      jobPostingId,
      versionId,
      versionNumber: version.versionNumber,
    })

    // Return the updated job posting
    const result = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!result) {
      throw new NotFoundException("Job posting not found after restore")
    }

    return result
  }
}
