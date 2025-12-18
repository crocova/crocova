import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JobPostingStatus, PreviewLayout } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { DepartmentDto } from "../../departments/dtos/department.dto"

// Custom field type enum (matches frontend types)
export type CustomFieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "DATE"
  | "CHECKBOX"
  | "RADIO"
  | "DROPDOWN"

export class JobPostingLocationDto {
  @ApiProperty({ description: "Location unique identifier" })
  @Expose()
  id: string

  @ApiPropertyOptional({ description: "City ID", nullable: true })
  @Expose()
  cityId: string | null

  @ApiProperty({ description: "Country ID" })
  @Expose()
  countryId: string

  @ApiProperty({ description: "Whether this location is remote" })
  @Expose()
  isRemote: boolean

  @ApiPropertyOptional({ description: "City name", nullable: true })
  @Expose()
  cityName?: string | null

  @ApiPropertyOptional({ description: "Country name", nullable: true })
  @Expose()
  countryName?: string | null
}

export class FixedFieldConfigDto {
  @ApiProperty({ description: "Whether the field is enabled" })
  @Expose()
  enabled: boolean

  @ApiProperty({ description: "Whether the field is required" })
  @Expose()
  required: boolean
}

export class CustomFieldOptionDto {
  @ApiProperty({ description: "Option unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Option label" })
  @Expose()
  label: string

  @ApiProperty({ description: "Option value" })
  @Expose()
  value: string

  @ApiProperty({ description: "Option order" })
  @Expose()
  order: number
}

export class CustomFieldDto {
  @ApiProperty({ description: "Field unique identifier" })
  @Expose()
  id: string

  @ApiProperty({
    description: "Field type",
    enum: ["TEXT", "TEXTAREA", "NUMBER", "DATE", "CHECKBOX", "RADIO", "DROPDOWN"],
  })
  @Expose()
  type: CustomFieldType

  @ApiProperty({ description: "Field label" })
  @Expose()
  label: string

  @ApiPropertyOptional({ description: "Field placeholder", nullable: true })
  @Expose()
  placeholder?: string | null

  @ApiProperty({ description: "Whether the field is required" })
  @Expose()
  required: boolean

  @ApiProperty({ description: "Field order" })
  @Expose()
  order: number

  @ApiPropertyOptional({
    description: "Field options for select/checkbox fields",
    nullable: true,
    type: [CustomFieldOptionDto],
  })
  @Expose()
  @Type(() => CustomFieldOptionDto)
  options?: CustomFieldOptionDto[]
}

export class JobPostingDto {
  @ApiProperty({ description: "Job posting unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiPropertyOptional({ description: "Department ID", nullable: true })
  @Expose()
  departmentId: string | null

  @ApiProperty({ description: "Job title" })
  @Expose()
  title: string

  @ApiProperty({ description: "Job description" })
  @Expose()
  description: string

  @ApiPropertyOptional({ description: "Internal notes", nullable: true })
  @Expose()
  internalNotes: string | null

  @ApiProperty({ enum: JobPostingStatus, description: "Job posting status" })
  @Expose()
  status: JobPostingStatus

  @ApiProperty({ description: "Fixed fields configuration" })
  @Expose()
  fixedFields: Record<string, FixedFieldConfigDto>

  @ApiProperty({ description: "Fixed fields order" })
  @Expose()
  fixedFieldsOrder: string[]

  @ApiProperty({ description: "Custom fields", type: [CustomFieldDto] })
  @Expose()
  customFields: CustomFieldDto[]

  @ApiProperty({ enum: PreviewLayout, description: "Preview layout" })
  @Expose()
  previewLayout: PreviewLayout

  @ApiProperty({ description: "Fast track flag" })
  @Expose()
  fastTrack: boolean

  @ApiProperty({ description: "ID of user who created the job posting" })
  @Expose()
  createdById: string

  @ApiPropertyOptional({
    description: "ID of user who last updated the job posting",
    nullable: true,
  })
  @Expose()
  updatedById: string | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class JobPostingJourneySummaryDto {
  @ApiProperty({ description: "Journey ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Journey name" })
  @Expose()
  name: string
}

export class JobPostingSummaryDto {
  @ApiProperty({ description: "Job posting unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Job title" })
  @Expose()
  title: string

  @ApiProperty({ enum: JobPostingStatus, description: "Job posting status" })
  @Expose()
  status: JobPostingStatus

  @ApiPropertyOptional({ description: "Department", type: DepartmentDto })
  @Expose()
  @Type(() => DepartmentDto)
  department?: DepartmentDto | null

  @ApiProperty({ description: "Locations", type: [JobPostingLocationDto] })
  @Expose()
  @Type(() => JobPostingLocationDto)
  locations: JobPostingLocationDto[]

  @ApiProperty({ description: "Number of applications for this job posting" })
  @Expose()
  applicationCount: number

  @ApiPropertyOptional({
    description: "Associated journey (max one per job posting)",
    type: JobPostingJourneySummaryDto,
    nullable: true,
  })
  @Expose()
  @Type(() => JobPostingJourneySummaryDto)
  journey?: JobPostingJourneySummaryDto | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class JobPostingWithDetailsDto extends JobPostingDto {
  @ApiPropertyOptional({ description: "Department", type: DepartmentDto })
  @Expose()
  @Type(() => DepartmentDto)
  department?: DepartmentDto | null

  @ApiProperty({ description: "Locations", type: [JobPostingLocationDto] })
  @Expose()
  @Type(() => JobPostingLocationDto)
  locations: JobPostingLocationDto[]

  @ApiPropertyOptional({ description: "User who created the job posting", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  createdBy?: UserSummaryDto

  @ApiPropertyOptional({
    description: "User who last updated the job posting",
    type: UserSummaryDto,
  })
  @Expose()
  @Type(() => UserSummaryDto)
  updatedBy?: UserSummaryDto | null
}

export class PublicJobPostingDto {
  @ApiProperty({ description: "Job posting unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Job title" })
  @Expose()
  title: string

  @ApiProperty({ description: "Job description" })
  @Expose()
  description: string

  @ApiPropertyOptional({ description: "Department name", nullable: true })
  @Expose()
  departmentName?: string | null

  @ApiPropertyOptional({ description: "Organization name" })
  @Expose()
  organizationName?: string

  @ApiPropertyOptional({ description: "Organization logo URL", nullable: true })
  @Expose()
  organizationLogo?: string | null

  @ApiProperty({ description: "Organization default locale", example: "en" })
  @Expose()
  organizationDefaultLocale: string

  @ApiProperty({ description: "Locations", type: [JobPostingLocationDto] })
  @Expose()
  @Type(() => JobPostingLocationDto)
  locations: JobPostingLocationDto[]

  @ApiProperty({ description: "Fixed fields configuration" })
  @Expose()
  fixedFields: Record<string, FixedFieldConfigDto>

  @ApiProperty({ description: "Fixed fields order" })
  @Expose()
  fixedFieldsOrder: string[]

  @ApiProperty({ description: "Custom fields", type: [CustomFieldDto] })
  @Expose()
  customFields: CustomFieldDto[]

  @ApiProperty({ enum: PreviewLayout, description: "Preview layout" })
  @Expose()
  previewLayout: PreviewLayout

  @ApiProperty({ description: "Fast track flag" })
  @Expose()
  fastTrack: boolean
}
