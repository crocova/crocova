import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { QuestionItemDto } from "./question-item.dto"

export class JobQuestionGroupDto {
  @ApiProperty({ description: "Question group unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this group belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Name of the question group" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Description of the question group", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ description: "Questions in this group", type: [QuestionItemDto] })
  @Expose()
  @Type(() => QuestionItemDto)
  questions: QuestionItemDto[]

  @ApiProperty({ description: "Number of questions in this group" })
  @Expose()
  questionCount: number

  @ApiProperty({ description: "ID of user who created the group" })
  @Expose()
  createdById: string

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class JobQuestionGroupWithCreatorDto extends JobQuestionGroupDto {
  @ApiPropertyOptional({ description: "User who created the group", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  createdBy?: UserSummaryDto
}
