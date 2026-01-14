import { ApiProperty } from "@nestjs/swagger"
import { JobPostingStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

export class AffectedJobDto {
  @ApiProperty({ description: "Job posting unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Job posting title" })
  @Expose()
  title: string

  @ApiProperty({ description: "Job posting status", enum: JobPostingStatus })
  @Expose()
  status: JobPostingStatus
}

export class AffectedJobsResponseDto {
  @ApiProperty({ description: "Total count of affected job postings" })
  @Expose()
  totalCount: number

  @ApiProperty({ description: "List of affected job postings", type: [AffectedJobDto] })
  @Expose()
  @Type(() => AffectedJobDto)
  jobs: AffectedJobDto[]
}
