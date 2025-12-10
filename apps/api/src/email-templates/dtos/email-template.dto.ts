import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { EmailTemplateCategory, EmailTemplateStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class EmailTemplateDto {
  @ApiProperty({ description: "Email template unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this template belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Template name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Email subject line (may contain variables)" })
  @Expose()
  subject: string

  @ApiProperty({ description: "Email body HTML content (may contain variables)" })
  @Expose()
  body: string

  @ApiProperty({ enum: EmailTemplateCategory, description: "Template category" })
  @Expose()
  category: EmailTemplateCategory

  @ApiProperty({ enum: EmailTemplateStatus, description: "Template status" })
  @Expose()
  status: EmailTemplateStatus

  @ApiPropertyOptional({ description: "Template description", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ description: "ID of user who created the template" })
  @Expose()
  createdById: string

  @ApiPropertyOptional({ description: "ID of user who last updated the template", nullable: true })
  @Expose()
  updatedById: string | null

  @ApiProperty({ description: "Template creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date

  @ApiProperty({ type: [String], description: "Variable keys used in this template" })
  @Expose()
  variables: string[]
}

export class EmailTemplateWithDetailsDto extends EmailTemplateDto {
  @ApiPropertyOptional({ description: "User who created the template", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  createdBy?: UserSummaryDto

  @ApiPropertyOptional({ description: "User who last updated the template", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  updatedBy?: UserSummaryDto | null

  @ApiPropertyOptional({ description: "Number of times this template has been used" })
  @Expose()
  usageCount?: number

  @ApiPropertyOptional({ description: "Date when template was last sent", nullable: true })
  @Expose()
  lastSentAt?: Date | null
}

export class EmailTemplateSummaryDto {
  @ApiProperty({ description: "Email template unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Template name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Email subject line" })
  @Expose()
  subject: string

  @ApiProperty({ enum: EmailTemplateCategory, description: "Template category" })
  @Expose()
  category: EmailTemplateCategory

  @ApiProperty({ enum: EmailTemplateStatus, description: "Template status" })
  @Expose()
  status: EmailTemplateStatus

  @ApiProperty({ description: "Template creation date" })
  @Expose()
  createdAt: Date
}
