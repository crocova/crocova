import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { PreviewLayout } from "@prisma/client"
import { Type } from "class-transformer"
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator"

import { UniqueLocations } from "../../common/validators/unique-locations.validator"

export class CreateJobPostingLocationDto {
  @ApiPropertyOptional({ description: "City ID" })
  @IsOptional()
  @IsString({ message: "City ID must be a string" })
  cityId?: string

  @ApiProperty({ description: "Country ID" })
  @IsString({ message: "Country ID must be a string" })
  countryId: string

  @ApiPropertyOptional({ description: "Whether this location is remote", default: false })
  @IsOptional()
  @IsBoolean({ message: "isRemote must be a boolean" })
  isRemote?: boolean
}

export class FixedFieldConfigInputDto {
  @ApiProperty({ description: "Whether the field is enabled" })
  @IsBoolean()
  enabled: boolean

  @ApiProperty({ description: "Whether the field is required" })
  @IsBoolean()
  required: boolean
}

export class CustomFieldOptionInputDto {
  @ApiProperty({ description: "Option unique identifier" })
  @IsString()
  id: string

  @ApiProperty({ description: "Option label" })
  @IsString()
  label: string

  @ApiProperty({ description: "Option value" })
  @IsString()
  value: string

  @ApiProperty({ description: "Option order" })
  @IsInt()
  order: number
}

export class CustomFieldInputDto {
  @ApiProperty({ description: "Field unique identifier" })
  @IsString()
  id: string

  @ApiProperty({ description: "Field type (TEXT, TEXTAREA, SELECT, CHECKBOX, etc.)" })
  @IsString()
  type: string

  @ApiProperty({ description: "Field label" })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  label: string

  @ApiPropertyOptional({ description: "Field placeholder" })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  placeholder?: string

  @ApiProperty({ description: "Whether the field is required" })
  @IsBoolean()
  required: boolean

  @ApiProperty({ description: "Field order" })
  @IsInt()
  order: number

  @ApiPropertyOptional({
    description: "Field options for select/checkbox fields",
    type: [CustomFieldOptionInputDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldOptionInputDto)
  options?: CustomFieldOptionInputDto[]
}

export class QuestionGroupReferenceInputDto {
  @ApiProperty({ description: "Question group ID to reference" })
  @IsString()
  questionGroupId: string

  @ApiProperty({ description: "Order position relative to other fields/references" })
  @IsInt()
  order: number
}

export class CreateJobPostingDto {
  @ApiProperty({ example: "Senior Software Engineer", description: "Job title" })
  @IsString({ message: "Title must be a string" })
  @MinLength(3, { message: "Title must be at least 3 characters" })
  @MaxLength(200, { message: "Title must be at most 200 characters" })
  title: string

  @ApiProperty({ description: "Job description" })
  @IsString({ message: "Description must be a string" })
  @MinLength(10, { message: "Description must be at least 10 characters" })
  description: string

  @ApiPropertyOptional({ description: "Department ID" })
  @IsOptional()
  @IsString({ message: "Department ID must be a string" })
  departmentId?: string

  @ApiPropertyOptional({ description: "Internal notes" })
  @IsOptional()
  @IsString({ message: "Internal notes must be a string" })
  internalNotes?: string

  @ApiProperty({ description: "Job locations", type: [CreateJobPostingLocationDto] })
  @IsArray({ message: "Locations must be an array" })
  @ArrayMinSize(1, { message: "At least one location is required" })
  @ValidateNested({ each: true })
  @Type(() => CreateJobPostingLocationDto)
  @UniqueLocations({
    message:
      "Duplicate locations are not allowed. Each location must have a unique country and city combination.",
  })
  locations: CreateJobPostingLocationDto[]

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
    description: "Question group references (live references to reusable question groups)",
    type: [QuestionGroupReferenceInputDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionGroupReferenceInputDto)
  questionGroupReferences?: QuestionGroupReferenceInputDto[]

  @ApiPropertyOptional({ enum: PreviewLayout, description: "Preview layout", default: "CLASSIC" })
  @IsOptional()
  @IsEnum(PreviewLayout, { message: "Invalid preview layout" })
  previewLayout?: PreviewLayout

  @ApiPropertyOptional({ description: "Fast track flag", default: false })
  @IsOptional()
  @IsBoolean({ message: "fastTrack must be a boolean" })
  fastTrack?: boolean
}
