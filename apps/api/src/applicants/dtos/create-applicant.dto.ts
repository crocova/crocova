import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsEmail, IsObject, IsOptional, IsString, MinLength } from "class-validator"

export class CreateApplicantDto {
  @ApiProperty({ description: "Applicant first name" })
  @IsString()
  @MinLength(1)
  firstName: string

  @ApiProperty({ description: "Applicant last name" })
  @IsString()
  @MinLength(1)
  lastName: string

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

  @ApiPropertyOptional({ description: "Resume URL" })
  @IsOptional()
  @IsString()
  resumeUrl?: string

  @ApiPropertyOptional({ description: "Resume file name" })
  @IsOptional()
  @IsString()
  resumeFileName?: string

  @ApiPropertyOptional({ description: "Source (linkedin, referral, direct, job_board)" })
  @IsOptional()
  @IsString()
  source?: string

  @ApiPropertyOptional({ description: "Source detail (referrer name, job board name)" })
  @IsOptional()
  @IsString()
  sourceDetail?: string

  @ApiPropertyOptional({ description: "GDPR consent status" })
  @IsOptional()
  @IsBoolean()
  gdprConsent?: boolean

  @ApiPropertyOptional({ description: "Marketing consent status" })
  @IsOptional()
  @IsBoolean()
  marketingConsent?: boolean
}
