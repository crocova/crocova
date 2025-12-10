import { ApiPropertyOptional } from "@nestjs/swagger"
import { EmailTemplateCategory, EmailTemplateStatus } from "@prisma/client"
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateEmailTemplateDto {
  @ApiPropertyOptional({ example: "Welcome Email", description: "Template name" })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name?: string

  @ApiPropertyOptional({
    example: "Welcome to {{organizationName}}!",
    description: "Email subject line",
  })
  @IsOptional()
  @IsString({ message: "Subject must be a string" })
  @MinLength(1, { message: "Subject is required" })
  @MaxLength(500, { message: "Subject must be at most 500 characters" })
  subject?: string

  @ApiPropertyOptional({
    example: "<p>Hello {{applicantName}},</p><p>Thank you for your application.</p>",
    description: "Email body HTML content",
  })
  @IsOptional()
  @IsString({ message: "Body must be a string" })
  body?: string

  @ApiPropertyOptional({
    enum: EmailTemplateCategory,
    description: "Template category",
  })
  @IsOptional()
  @IsEnum(EmailTemplateCategory, { message: "Invalid template category" })
  category?: EmailTemplateCategory

  @ApiPropertyOptional({
    enum: EmailTemplateStatus,
    description: "Template status",
  })
  @IsOptional()
  @IsEnum(EmailTemplateStatus, { message: "Invalid template status" })
  status?: EmailTemplateStatus

  @ApiPropertyOptional({ description: "Template description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(500, { message: "Description must be at most 500 characters" })
  description?: string
}
