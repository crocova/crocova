import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class ApplicantDto {
  @ApiProperty({ description: "Applicant unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Applicant first name" })
  @Expose()
  firstName: string

  @ApiProperty({ description: "Applicant last name" })
  @Expose()
  lastName: string

  @ApiProperty({ description: "Applicant email address" })
  @Expose()
  email: string

  @ApiPropertyOptional({ description: "Applicant phone number", nullable: true })
  @Expose()
  phone: string | null

  @ApiProperty({ description: "Profile data (linkedin, portfolio, etc.)" })
  @Expose()
  profileData: Record<string, unknown>

  @ApiPropertyOptional({ description: "Resume URL", nullable: true })
  @Expose()
  resumeUrl: string | null

  @ApiPropertyOptional({ description: "Resume file name", nullable: true })
  @Expose()
  resumeFileName: string | null

  @ApiPropertyOptional({
    description: "Source (linkedin, referral, direct, job_board)",
    nullable: true,
  })
  @Expose()
  source: string | null

  @ApiPropertyOptional({
    description: "Source detail (referrer name, job board name)",
    nullable: true,
  })
  @Expose()
  sourceDetail: string | null

  @ApiProperty({ description: "GDPR consent status" })
  @Expose()
  gdprConsent: boolean

  @ApiPropertyOptional({ description: "GDPR consent timestamp", nullable: true })
  @Expose()
  gdprConsentAt: Date | null

  @ApiProperty({ description: "Marketing consent status" })
  @Expose()
  marketingConsent: boolean

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class ApplicantSummaryDto {
  @ApiProperty({ description: "Applicant unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Applicant first name" })
  @Expose()
  firstName: string

  @ApiProperty({ description: "Applicant last name" })
  @Expose()
  lastName: string

  @ApiProperty({ description: "Applicant email address" })
  @Expose()
  email: string

  @ApiPropertyOptional({ description: "Applicant phone number", nullable: true })
  @Expose()
  phone: string | null

  @ApiPropertyOptional({ description: "Resume URL", nullable: true })
  @Expose()
  resumeUrl: string | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date
}

export class ApplicantWithApplicationCountDto extends ApplicantSummaryDto {
  @ApiProperty({ description: "Total number of applications" })
  @Expose()
  applicationCount: number
}
