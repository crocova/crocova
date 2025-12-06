import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { ApplicationStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { ApplicantSummaryDto } from "../../applicants/dtos/applicant.dto"
import { JobPostingSummaryDto } from "../../job-postings/dtos/job-posting.dto"

export class ApplicationDto {
  @ApiProperty({ description: "Application unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Applicant ID" })
  @Expose()
  applicantId: string

  @ApiProperty({ description: "Job posting ID" })
  @Expose()
  jobPostingId: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiProperty({ enum: ApplicationStatus, description: "Application status" })
  @Expose()
  status: ApplicationStatus

  @ApiProperty({ description: "Form responses (field answers)" })
  @Expose()
  formResponses: Record<string, unknown>

  @ApiPropertyOptional({ description: "Resume URL", nullable: true })
  @Expose()
  resumeUrl: string | null

  @ApiPropertyOptional({ description: "Resume file name", nullable: true })
  @Expose()
  resumeFileName: string | null

  @ApiPropertyOptional({ description: "Cover letter", nullable: true })
  @Expose()
  coverLetter: string | null

  @ApiProperty({ description: "Additional documents" })
  @Expose()
  documents: unknown[]

  @ApiPropertyOptional({ description: "Internal notes (not visible to applicant)", nullable: true })
  @Expose()
  internalNotes: string | null

  @ApiProperty({ description: "Evaluation data (scores, assessments)" })
  @Expose()
  evaluationData: Record<string, unknown>

  @ApiProperty({ description: "Application submission date" })
  @Expose()
  submittedAt: Date

  @ApiPropertyOptional({ description: "Review date", nullable: true })
  @Expose()
  reviewedAt: Date | null

  @ApiPropertyOptional({ description: "Interview date", nullable: true })
  @Expose()
  interviewedAt: Date | null

  @ApiPropertyOptional({ description: "Offer date", nullable: true })
  @Expose()
  offeredAt: Date | null

  @ApiPropertyOptional({ description: "Final decision date", nullable: true })
  @Expose()
  decidedAt: Date | null

  @ApiPropertyOptional({ description: "Referred by (user ID)", nullable: true })
  @Expose()
  referredBy: string | null

  @ApiPropertyOptional({ description: "Referral source", nullable: true })
  @Expose()
  referralSource: string | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class ApplicationSummaryDto {
  @ApiProperty({ description: "Application unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Applicant ID" })
  @Expose()
  applicantId: string

  @ApiProperty({ description: "Job posting ID" })
  @Expose()
  jobPostingId: string

  @ApiProperty({ enum: ApplicationStatus, description: "Application status" })
  @Expose()
  status: ApplicationStatus

  @ApiProperty({ description: "Application submission date" })
  @Expose()
  submittedAt: Date

  @ApiPropertyOptional({ description: "Applicant summary", type: ApplicantSummaryDto })
  @Expose()
  @Type(() => ApplicantSummaryDto)
  applicant?: ApplicantSummaryDto

  @ApiPropertyOptional({ description: "Job posting title" })
  @Expose()
  jobPostingTitle?: string

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date
}

export class ApplicationWithDetailsDto extends ApplicationDto {
  @ApiPropertyOptional({ description: "Applicant details", type: ApplicantSummaryDto })
  @Expose()
  @Type(() => ApplicantSummaryDto)
  applicant?: ApplicantSummaryDto

  @ApiPropertyOptional({ description: "Job posting summary", type: JobPostingSummaryDto })
  @Expose()
  @Type(() => JobPostingSummaryDto)
  jobPosting?: JobPostingSummaryDto
}

export class PublicApplicationStatusDto {
  @ApiProperty({ description: "Application unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ enum: ApplicationStatus, description: "Application status" })
  @Expose()
  status: ApplicationStatus

  @ApiProperty({ description: "Job posting title" })
  @Expose()
  jobPostingTitle: string

  @ApiProperty({ description: "Organization name" })
  @Expose()
  organizationName: string

  @ApiProperty({ description: "Application submission date" })
  @Expose()
  submittedAt: Date
}
