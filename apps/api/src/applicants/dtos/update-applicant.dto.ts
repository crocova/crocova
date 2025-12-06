import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsEmail, IsObject, IsOptional, IsString, MinLength } from "class-validator"

export class UpdateApplicantDto {
  @ApiPropertyOptional({ description: "Applicant first name" })
  @IsOptional()
  @IsString()
  @MinLength(1)
  firstName?: string

  @ApiPropertyOptional({ description: "Applicant last name" })
  @IsOptional()
  @IsString()
  @MinLength(1)
  lastName?: string

  @ApiPropertyOptional({ description: "Applicant email address" })
  @IsOptional()
  @IsEmail()
  email?: string

  @ApiPropertyOptional({ description: "Applicant phone number" })
  @IsOptional()
  @IsString()
  phone?: string | null

  @ApiPropertyOptional({ description: "Profile data (linkedin, portfolio, etc.)" })
  @IsOptional()
  @IsObject()
  profileData?: Record<string, unknown>

  @ApiPropertyOptional({ description: "Resume URL" })
  @IsOptional()
  @IsString()
  resumeUrl?: string | null

  @ApiPropertyOptional({ description: "Resume file name" })
  @IsOptional()
  @IsString()
  resumeFileName?: string | null

  @ApiPropertyOptional({ description: "Source (linkedin, referral, direct, job_board)" })
  @IsOptional()
  @IsString()
  source?: string | null

  @ApiPropertyOptional({ description: "Source detail (referrer name, job board name)" })
  @IsOptional()
  @IsString()
  sourceDetail?: string | null

  @ApiPropertyOptional({ description: "GDPR consent status" })
  @IsOptional()
  @IsBoolean()
  gdprConsent?: boolean

  @ApiPropertyOptional({ description: "Marketing consent status" })
  @IsOptional()
  @IsBoolean()
  marketingConsent?: boolean
}
