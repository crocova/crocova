import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class DepartmentDto {
  @ApiProperty({ description: "Department unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this department belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Department name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Department description", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ description: "Department creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class DepartmentWithCountDto extends DepartmentDto {
  @ApiPropertyOptional({ description: "Number of job postings in this department" })
  @Expose()
  jobPostingCount?: number
}
