import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class ApplicationAnalyticsDto {
  @ApiProperty({ description: "Total number of applications (all-time)" })
  @Expose()
  totalApplications: number

  @ApiProperty({ description: "Number of applications received this week (last 7 days)" })
  @Expose()
  applicationsThisWeek: number

  @ApiProperty({ description: "Number of applications received last week (7-14 days ago)" })
  @Expose()
  applicationsLastWeek: number

  @ApiProperty({
    description: "Weekly trend compared to previous week",
    enum: ["up", "down", "stable"],
  })
  @Expose()
  weeklyTrend: "up" | "down" | "stable"

  @ApiPropertyOptional({
    description: "Average CV score from CV analyzer (0-100)",
    nullable: true,
  })
  @Expose()
  averageCvScore: number | null

  @ApiPropertyOptional({
    description: "Percentage of CVs that passed the threshold (score >= 70)",
    nullable: true,
  })
  @Expose()
  cvPassRate: number | null

  @ApiProperty({ description: "Number of applications with CV score >= 85" })
  @Expose()
  topScoringCvs: number

  @ApiProperty({
    description: "Number of active candidates (PENDING, REVIEWING, INTERVIEW, OFFERED)",
  })
  @Expose()
  activeCandidates: number

  @ApiPropertyOptional({
    description: "Percentage of applications that moved past PENDING status",
    nullable: true,
  })
  @Expose()
  screeningPassThroughRate: number | null

  @ApiProperty({ description: "Number of applications awaiting review (PENDING status)" })
  @Expose()
  pendingReview: number
}
