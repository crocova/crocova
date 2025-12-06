import { ApiProperty } from "@nestjs/swagger"
import { IsIn, IsNumber, IsString, Max, Min } from "class-validator"

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export class RequestUploadUrlDto {
  @ApiProperty({ description: "Original file name" })
  @IsString()
  fileName: string

  @ApiProperty({
    description: "File MIME type",
    enum: ALLOWED_MIME_TYPES,
  })
  @IsString()
  @IsIn(ALLOWED_MIME_TYPES, {
    message: "Invalid file type. Allowed types: PDF, DOC, DOCX",
  })
  contentType: string

  @ApiProperty({ description: "File size in bytes", maximum: MAX_FILE_SIZE })
  @IsNumber()
  @Min(1)
  @Max(MAX_FILE_SIZE, {
    message: `File size exceeds maximum allowed size of ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
  })
  fileSize: number

  @ApiProperty({ description: "Job posting ID this document is for" })
  @IsString()
  jobPostingId: string
}
