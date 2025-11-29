import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsNotEmpty } from "class-validator"

export class ValidateSessionDto {
  @ApiProperty({ description: "Session token to validate" })
  @IsString({ message: "Session token must be a string" })
  @IsNotEmpty({ message: "Session token is required" })
  sessionToken: string
}
