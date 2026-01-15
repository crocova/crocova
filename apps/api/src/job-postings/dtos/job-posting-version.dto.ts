import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JobPostingStatus, JobPostingVersionChangeType, PreviewLayout } from "@prisma/client"
import { Expose, Type } from "class-transformer"

// ============================================================================
// Location Snapshot DTO
// ============================================================================

export class LocationSnapshotDto {
  @Expose()
  @ApiProperty({ description: "Location ID" })
  id: string

  @Expose()
  @ApiPropertyOptional({ description: "City ID" })
  cityId?: string | null

  @Expose()
  @ApiProperty({ description: "Country ID" })
  countryId: string

  @Expose()
  @ApiProperty({ description: "Whether this is a remote position" })
  isRemote: boolean

  @Expose()
  @ApiPropertyOptional({ description: "City name (for display)" })
  cityName?: string | null

  @Expose()
  @ApiPropertyOptional({ description: "Country name (for display)" })
  countryName?: string | null
}

// ============================================================================
// Question Group Reference Snapshot DTO
// ============================================================================

export class QuestionGroupReferenceSnapshotDto {
  @Expose()
  @ApiProperty({ description: "Question group ID" })
  questionGroupId: string

  @Expose()
  @ApiProperty({ description: "Display order" })
  order: number
}

// ============================================================================
// Job Posting Version List Item DTO (lightweight for listing)
// ============================================================================

export class JobPostingVersionListItemDto {
  @Expose()
  @ApiProperty({ description: "Version ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Version number" })
  versionNumber: number

  @Expose()
  @ApiProperty({
    description: "Type of change",
    enum: ["UPDATE", "PUBLISH", "CLOSE", "DRAFT"],
  })
  changeType: JobPostingVersionChangeType

  @Expose()
  @ApiPropertyOptional({ description: "Summary of changes" })
  changeSummary?: string | null

  @Expose()
  @ApiPropertyOptional({ description: "User ID who made the change" })
  userId?: string | null

  @Expose()
  @ApiPropertyOptional({ description: "User name who made the change" })
  userName?: string | null

  @Expose()
  @ApiProperty({ description: "Status at this version", enum: JobPostingStatus })
  status: JobPostingStatus

  @Expose()
  @ApiProperty({ description: "Job posting title at this version" })
  title: string

  @Expose()
  @ApiProperty({ description: "Version created timestamp" })
  createdAt: Date
}

// ============================================================================
// Job Posting Version DTO (full snapshot for restore operations)
// ============================================================================

export class JobPostingVersionDto {
  @Expose()
  @ApiProperty({ description: "Version ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Job posting ID" })
  jobPostingId: string

  @Expose()
  @ApiProperty({ description: "Organization ID" })
  organizationId: string

  @Expose()
  @ApiProperty({ description: "Version number" })
  versionNumber: number

  // Snapshot fields
  @Expose()
  @ApiProperty({ description: "Status at this version", enum: JobPostingStatus })
  status: JobPostingStatus

  @Expose()
  @ApiProperty({ description: "Job posting title" })
  title: string

  @Expose()
  @ApiProperty({ description: "Job posting description" })
  description: string

  @Expose()
  @ApiPropertyOptional({ description: "Internal notes" })
  internalNotes?: string | null

  @Expose()
  @ApiPropertyOptional({ description: "Department ID" })
  departmentId?: string | null

  @Expose()
  @ApiProperty({ description: "Fixed fields configuration" })
  fixedFields: Record<string, unknown>

  @Expose()
  @ApiProperty({ description: "Fixed fields order", type: [String] })
  fixedFieldsOrder: string[]

  @Expose()
  @ApiProperty({ description: "Custom fields" })
  customFields: unknown[]

  @Expose()
  @ApiProperty({ description: "Preview layout", enum: PreviewLayout })
  previewLayout: PreviewLayout

  @Expose()
  @ApiProperty({ description: "Fast track enabled" })
  fastTrack: boolean

  @Expose()
  @ApiProperty({ description: "Locations snapshot", type: [LocationSnapshotDto] })
  @Type(() => LocationSnapshotDto)
  locationsSnapshot: LocationSnapshotDto[]

  @Expose()
  @ApiProperty({
    description: "Question group references snapshot",
    type: [QuestionGroupReferenceSnapshotDto],
  })
  @Type(() => QuestionGroupReferenceSnapshotDto)
  questionGroupReferencesSnapshot: QuestionGroupReferenceSnapshotDto[]

  // Metadata
  @Expose()
  @ApiProperty({
    description: "Type of change",
    enum: ["UPDATE", "PUBLISH", "CLOSE", "DRAFT"],
  })
  changeType: JobPostingVersionChangeType

  @Expose()
  @ApiPropertyOptional({ description: "Summary of changes" })
  changeSummary?: string | null

  @Expose()
  @ApiPropertyOptional({ description: "User ID who made the change" })
  userId?: string | null

  @Expose()
  @ApiPropertyOptional({ description: "User name who made the change" })
  userName?: string | null

  @Expose()
  @ApiProperty({ description: "Version created timestamp" })
  createdAt: Date
}
