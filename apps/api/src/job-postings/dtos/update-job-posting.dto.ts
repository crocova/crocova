import { ApiPropertyOptional } from "@nestjs/swagger"
import { JobPostingStatus, PreviewLayout } from "@prisma/client"
import { Type } from "class-transformer"
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator"

import { UniqueLocations } from "../../common/validators/unique-locations.validator"
import {
  CustomFieldInputDto,
  FixedFieldConfigInputDto,
  QuestionGroupReferenceInputDto,
} from "./create-job-posting.dto"

export class UpdateLocationDto {
  @ApiPropertyOptional({ description: "City ID" })
  @IsOptional()
  @IsString()
  cityId?: string

  @ApiPropertyOptional({ description: "Country ID" })
  @IsString()
  countryId: string

  @ApiPropertyOptional({ description: "Whether this location is remote" })
  @IsOptional()
  @IsBoolean()
  isRemote?: boolean
}

export class UpdateJobPostingDto {
  @ApiPropertyOptional({ description: "Job title" })
  @IsOptional()
  @IsString({ message: "Title must be a string" })
  @MinLength(3, { message: "Title must be at least 3 characters" })
  @MaxLength(200, { message: "Title must be at most 200 characters" })
  title?: string

  @ApiPropertyOptional({ description: "Job description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MinLength(10, { message: "Description must be at least 10 characters" })
  description?: string

  @ApiPropertyOptional({ description: "Department ID" })
  @IsOptional()
  @IsString({ message: "Department ID must be a string" })
  departmentId?: string | null

  @ApiPropertyOptional({ description: "Internal notes" })
  @IsOptional()
  @IsString({ message: "Internal notes must be a string" })
  internalNotes?: string | null

  @ApiPropertyOptional({ enum: JobPostingStatus, description: "Job posting status" })
  @IsOptional()
  @IsEnum(JobPostingStatus, { message: "Invalid status" })
  status?: JobPostingStatus

  @ApiPropertyOptional({ description: "Fixed fields configuration" })
  @IsOptional()
  fixedFields?: Record<string, FixedFieldConfigInputDto>

  @ApiPropertyOptional({ description: "Fixed fields order", type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fixedFieldsOrder?: string[]

  @ApiPropertyOptional({
    description: "Custom fields (inline one-off questions)",
    type: [CustomFieldInputDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldInputDto)
  customFields?: CustomFieldInputDto[]

  @ApiPropertyOptional({
    description: "Question group references (replaces all existing references)",
    type: [QuestionGroupReferenceInputDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionGroupReferenceInputDto)
  questionGroupReferences?: QuestionGroupReferenceInputDto[]

  @ApiPropertyOptional({ enum: PreviewLayout, description: "Preview layout" })
  @IsOptional()
  @IsEnum(PreviewLayout, { message: "Invalid preview layout" })
  previewLayout?: PreviewLayout

  @ApiPropertyOptional({ description: "Fast track flag" })
  @IsOptional()
  @IsBoolean({ message: "fastTrack must be a boolean" })
  fastTrack?: boolean

  @ApiPropertyOptional({
    description: "Job locations - replaces all existing locations",
    type: [UpdateLocationDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateLocationDto)
  @UniqueLocations({
    message:
      "Duplicate locations are not allowed. Each location must have a unique country and city combination.",
  })
  locations?: UpdateLocationDto[]
}
