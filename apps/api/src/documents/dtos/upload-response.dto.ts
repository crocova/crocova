import { ApiProperty } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class UploadUrlResponseDto {
  @ApiProperty({ description: "Presigned URL for uploading the file" })
  @Expose()
  uploadUrl: string

  @ApiProperty({ description: "S3 key to use when submitting the application" })
  @Expose()
  key: string

  @ApiProperty({ description: "URL expiration time in seconds" })
  @Expose()
  expiresIn: number
}

export class DownloadUrlResponseDto {
  @ApiProperty({ description: "Presigned URL for downloading the file" })
  @Expose()
  downloadUrl: string

  @ApiProperty({ description: "Original file name" })
  @Expose()
  fileName: string

  @ApiProperty({ description: "URL expiration time in seconds" })
  @Expose()
  expiresIn: number
}
