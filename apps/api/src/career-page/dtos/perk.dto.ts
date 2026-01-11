import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator"

export class CreatePerkDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: "Icon name or emoji" })
  icon: string

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: "Perk title" })
  title: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Perk description" })
  description?: string

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiPropertyOptional({ description: "Display order" })
  order?: number
}

export class UpdatePerkDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Icon name or emoji" })
  icon?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Perk title" })
  title?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Perk description" })
  description?: string

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiPropertyOptional({ description: "Display order" })
  order?: number
}

export class ReorderPerksDto {
  @ApiProperty({ description: "Ordered array of perk IDs", type: [String] })
  @IsString({ each: true })
  ids: string[]
}
