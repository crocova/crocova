import { ApiPropertyOptional } from "@nestjs/swagger"
import { ApplicationStatus } from "@prisma/client"
import { IsArray, IsEnum, IsObject, IsOptional, IsString } from "class-validator"

export class UpdateApplicationDto {
  @ApiPropertyOptional({ enum: ApplicationStatus, description: "Application status" })
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus

  @ApiPropertyOptional({ description: "Form responses (field answers)" })
  @IsOptional()
  @IsObject()
  formResponses?: Record<string, unknown>

  @ApiPropertyOptional({ description: "Resume URL" })
  @IsOptional()
  @IsString()
  resumeUrl?: string | null

  @ApiPropertyOptional({ description: "Resume file name" })
  @IsOptional()
  @IsString()
  resumeFileName?: string | null

  @ApiPropertyOptional({ description: "Cover letter" })
  @IsOptional()
  @IsString()
  coverLetter?: string | null

  @ApiPropertyOptional({ description: "Additional documents" })
  @IsOptional()
  @IsArray()
  documents?: unknown[]

  @ApiPropertyOptional({ description: "Internal notes (not visible to applicant)" })
  @IsOptional()
  @IsString()
  internalNotes?: string | null

  @ApiPropertyOptional({ description: "Evaluation data (scores, assessments)" })
  @IsOptional()
  @IsObject()
  evaluationData?: Record<string, unknown>

  @ApiPropertyOptional({ description: "Referred by (user ID)" })
  @IsOptional()
  @IsString()
  referredBy?: string | null

  @ApiPropertyOptional({ description: "Referral source" })
  @IsOptional()
  @IsString()
  referralSource?: string | null
}
