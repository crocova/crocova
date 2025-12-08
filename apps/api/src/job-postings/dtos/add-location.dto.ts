import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsOptional, IsString } from "class-validator"

export class AddLocationDto {
  @ApiPropertyOptional({ description: "City ID" })
  @IsOptional()
  @IsString({ message: "City ID must be a string" })
  cityId?: string

  @ApiProperty({ description: "Country ID" })
  @IsString({ message: "Country ID must be a string" })
  countryId: string

  @ApiPropertyOptional({ description: "Whether this location is remote", default: false })
  @IsOptional()
  @IsBoolean({ message: "isRemote must be a boolean" })
  isRemote?: boolean
}
