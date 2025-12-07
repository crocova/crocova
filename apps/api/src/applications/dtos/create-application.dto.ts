import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsObject,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from "class-validator"

export class ApplicantInfoDto {
  @ApiProperty({ description: "Applicant first name" })
  @IsString()
  @MinLength(1)
  firstName: string

  @ApiPropertyOptional({ description: "Applicant last name" })
  @IsOptional()
  @IsString()
  lastName?: string

  @ApiProperty({ description: "Applicant email address" })
  @IsEmail()
  email: string

  @ApiPropertyOptional({ description: "Applicant phone number" })
  @IsOptional()
  @IsString()
  phone?: string

  @ApiPropertyOptional({ description: "Profile data (linkedin, portfolio, etc.)" })
  @IsOptional()
  @IsObject()
  profileData?: Record<string, unknown>

  @ApiPropertyOptional({ description: "GDPR consent status" })
  @IsOptional()
  @IsBoolean()
  gdprConsent?: boolean

  @ApiPropertyOptional({ description: "Marketing consent status" })
  @IsOptional()
  @IsBoolean()
  marketingConsent?: boolean
}

export class CreateApplicationDto {
  @ApiProperty({ description: "Job posting ID" })
  @IsString()
  jobPostingId: string

  @ApiProperty({ description: "Applicant information", type: ApplicantInfoDto })
  @ValidateNested()
  @Type(() => ApplicantInfoDto)
  applicant: ApplicantInfoDto

  @ApiPropertyOptional({ description: "Form responses (field answers)" })
  @IsOptional()
  @IsObject()
  formResponses?: Record<string, unknown>

  @ApiPropertyOptional({ description: "Resume URL" })
  @IsOptional()
  @IsString()
  resumeUrl?: string

  @ApiPropertyOptional({ description: "Resume file name" })
  @IsOptional()
  @IsString()
  resumeFileName?: string

  @ApiPropertyOptional({ description: "Cover letter" })
  @IsOptional()
  @IsString()
  coverLetter?: string

  @ApiPropertyOptional({ description: "Additional documents" })
  @IsOptional()
  @IsArray()
  documents?: unknown[]

  @ApiPropertyOptional({ description: "Source (linkedin, referral, direct, job_board)" })
  @IsOptional()
  @IsString()
  source?: string

  @ApiPropertyOptional({ description: "Source detail (referrer name, job board name)" })
  @IsOptional()
  @IsString()
  sourceDetail?: string

  @ApiPropertyOptional({ description: "Referral source" })
  @IsOptional()
  @IsString()
  referralSource?: string

  @ApiPropertyOptional({ description: "reCAPTCHA token for spam protection" })
  @IsOptional()
  @IsString()
  recaptchaToken?: string
}
