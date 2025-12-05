import { ApiProperty } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class UploadLogoResponseDto {
  @ApiProperty({ description: "URL of the uploaded logo" })
  @Expose()
  url: string

  @ApiProperty({ description: "Whether the upload was successful" })
  @Expose()
  success: boolean
}
