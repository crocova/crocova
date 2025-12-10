import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { EmailTemplateCategory, EmailTemplateStatus } from "@prisma/client"
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator"

export class CreateEmailTemplateDto {
  @ApiProperty({ example: "Welcome Email", description: "Template name" })
  @IsString({ message: "Name must be a string" })
  @IsNotEmpty({ message: "Name is required" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name: string

  @ApiProperty({ example: "Welcome to {{organizationName}}!", description: "Email subject line" })
  @IsString({ message: "Subject must be a string" })
  @IsNotEmpty({ message: "Subject is required" })
  @MinLength(1, { message: "Subject is required" })
  @MaxLength(500, { message: "Subject must be at most 500 characters" })
  subject: string

  @ApiProperty({
    example: "<p>Hello {{applicantName}},</p><p>Thank you for your application.</p>",
    description: "Email body HTML content",
  })
  @IsString({ message: "Body must be a string" })
  @IsNotEmpty({ message: "Body is required" })
  body: string

  @ApiPropertyOptional({
    enum: EmailTemplateCategory,
    default: EmailTemplateCategory.CUSTOM,
    description: "Template category",
  })
  @IsOptional()
  @IsEnum(EmailTemplateCategory, { message: "Invalid template category" })
  category?: EmailTemplateCategory

  @ApiPropertyOptional({
    enum: EmailTemplateStatus,
    default: EmailTemplateStatus.PUBLISHED,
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
