import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose, Type } from "class-transformer"
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"

// Question types allowed for job question groups
export type QuestionItemType = "TEXT" | "TEXTAREA" | "RADIO" | "DROPDOWN"

export class QuestionOptionDto {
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

export class QuestionOptionInputDto {
  @ApiProperty({ description: "Option unique identifier" })
  @IsString()
  id: string

  @ApiProperty({ description: "Option label" })
  @IsString()
  @MinLength(1, { message: "Option label is required" })
  @MaxLength(200, { message: "Option label must be at most 200 characters" })
  label: string

  @ApiProperty({ description: "Option value" })
  @IsString()
  @MinLength(1, { message: "Option value is required" })
  @MaxLength(200, { message: "Option value must be at most 200 characters" })
  value: string

  @ApiProperty({ description: "Option order" })
  @IsInt()
  @Min(0)
  order: number
}

export class QuestionItemDto {
  @ApiProperty({ description: "Question unique identifier" })
  @Expose()
  id: string

  @ApiProperty({
    description: "Question type",
    enum: ["TEXT", "TEXTAREA", "RADIO", "DROPDOWN"],
  })
  @Expose()
  type: QuestionItemType

  @ApiProperty({ description: "Question label/text shown to applicants" })
  @Expose()
  label: string

  @ApiPropertyOptional({ description: "Placeholder text", nullable: true })
  @Expose()
  placeholder?: string | null

  @ApiProperty({ description: "Whether the question is required" })
  @Expose()
  required: boolean

  @ApiPropertyOptional({
    description: "Options for RADIO/DROPDOWN fields",
    type: [QuestionOptionDto],
  })
  @Expose()
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[]

  @ApiProperty({ description: "Question order within the group" })
  @Expose()
  order: number
}

export class QuestionItemInputDto {
  @ApiPropertyOptional({ description: "Question unique identifier (optional for new questions)" })
  @IsOptional()
  @IsString()
  id?: string

  @ApiProperty({
    example: "TEXT",
    description: "Question type",
    enum: ["TEXT", "TEXTAREA", "RADIO", "DROPDOWN"],
  })
  @IsString()
  @IsIn(["TEXT", "TEXTAREA", "RADIO", "DROPDOWN"], {
    message: "Type must be one of: TEXT, TEXTAREA, RADIO, DROPDOWN",
  })
  type: QuestionItemType

  @ApiProperty({
    example: "How many years of experience do you have?",
    description: "Question label/text shown to applicants",
  })
  @IsString({ message: "Label must be a string" })
  @MinLength(2, { message: "Label must be at least 2 characters" })
  @MaxLength(500, { message: "Label must be at most 500 characters" })
  label: string

  @ApiPropertyOptional({ example: "Enter your answer", description: "Placeholder text" })
  @IsOptional()
  @IsString({ message: "Placeholder must be a string" })
  @MaxLength(200, { message: "Placeholder must be at most 200 characters" })
  placeholder?: string

  @ApiProperty({ example: false, description: "Whether the question is required" })
  @IsBoolean({ message: "Required must be a boolean" })
  required: boolean

  @ApiPropertyOptional({
    description: "Options for RADIO/DROPDOWN fields",
    type: [QuestionOptionInputDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionInputDto)
  options?: QuestionOptionInputDto[]

  @ApiProperty({ example: 0, description: "Question order within the group" })
  @IsInt()
  @Min(0)
  order: number
}
