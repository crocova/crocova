import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsInt, IsOptional } from "class-validator"

export class AddLocationDto {
  @ApiPropertyOptional({ description: "City ID" })
  @IsOptional()
  @IsInt({ message: "City ID must be an integer" })
  cityId?: number

  @ApiProperty({ description: "Country ID" })
  @IsInt({ message: "Country ID must be an integer" })
  countryId: number

  @ApiPropertyOptional({ description: "Whether this location is remote", default: false })
  @IsOptional()
  @IsBoolean({ message: "isRemote must be a boolean" })
  isRemote?: boolean
}
