import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator"

import { QuestionItemInputDto } from "./question-item.dto"

export class UpdateJobQuestionGroupDto {
  @ApiPropertyOptional({
    example: "Technical Screening",
    description: "Name of the question group",
  })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name?: string

  @ApiPropertyOptional({
    example: "Standard questions for technical role screening",
    description: "Description of what this question group is for",
  })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(500, { message: "Description must be at most 500 characters" })
  description?: string

  @ApiPropertyOptional({
    description: "Questions in this group (replaces all existing questions)",
    type: [QuestionItemInputDto],
  })
  @IsOptional()
  @IsArray({ message: "Questions must be an array" })
  @ValidateNested({ each: true })
  @Type(() => QuestionItemInputDto)
  questions?: QuestionItemInputDto[]
}
