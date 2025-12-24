import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString } from "class-validator"

/**
 * Request DTO for extracting CV analysis criteria from job description
 */
export class ExtractCriteriaRequestDto {
  @ApiProperty({
    description: "The job description text to extract criteria from",
    example: "We are looking for a senior software engineer with 5+ years experience...",
  })
  @IsString()
  @IsNotEmpty()
  jobDescription: string
}

/**
 * Individual criterion extracted from job description
 */
export class ExtractedCriterionDto {
  @ApiProperty({ description: "Unique identifier", example: "technical-skills" })
  id: string

  @ApiProperty({ description: "Display name", example: "Technical Skills" })
  name: string

  @ApiProperty({
    description: "What to evaluate for this criterion",
    example: "Proficiency in required programming languages and frameworks",
  })
  description?: string

  @ApiProperty({ description: "Weight as percentage (0-100)", example: 35 })
  weight: number

  @ApiProperty({
    description: "Keywords to look for in CVs",
    example: ["python", "javascript", "react"],
  })
  keywords?: string[]

  @ApiProperty({ description: "Whether this criterion is required", example: false })
  isRequired: boolean
}

/**
 * Response DTO for extracted criteria
 */
export class ExtractCriteriaResponseDto {
  @ApiProperty({
    description: "Extracted criteria from job description",
    type: [ExtractedCriterionDto],
  })
  criteria: ExtractedCriterionDto[]
}
