import { ApiPropertyOptional } from "@nestjs/swagger"
import { CareerPageStatus } from "@prisma/client"
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
} from "class-validator"

export class UpdateCareerPageDto {
  @IsOptional()
  @IsEnum(CareerPageStatus)
  @ApiPropertyOptional({ description: "Career page status", enum: CareerPageStatus })
  status?: CareerPageStatus

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ description: "Section display order", type: [String] })
  sectionsOrder?: string[]

  @IsOptional()
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: "Must be a valid hex color (e.g., #FF0000)" })
  @ApiPropertyOptional({ description: "Primary brand color (hex)" })
  primaryColor?: string

  @IsOptional()
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: "Must be a valid hex color (e.g., #FF0000)" })
  @ApiPropertyOptional({ description: "Secondary brand color (hex)" })
  secondaryColor?: string

  @IsOptional()
  @IsUrl()
  @ApiPropertyOptional({ description: "Hero background image URL" })
  heroImageUrl?: string

  @IsOptional()
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: "Must be a valid hex color (e.g., #000000)" })
  @ApiPropertyOptional({ description: "Hero overlay color (hex)" })
  heroOverlayColor?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  @ApiPropertyOptional({ description: "Hero overlay opacity (0-1)" })
  heroOverlayOpacity?: number

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Hero headline text" })
  heroHeadline?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Hero subheadline text" })
  heroSubheadline?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Logo position in hero: top, center, hidden" })
  heroLogoPosition?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Logo size in hero: small, medium, large" })
  heroLogoSize?: string

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ description: "Show headline in hero section" })
  heroShowHeadline?: boolean

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ description: "Show background image in hero section" })
  heroShowBackground?: boolean

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "About section title" })
  aboutTitle?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "About section content (HTML)" })
  aboutContent?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Google Analytics tracking ID" })
  gaTrackingId?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Custom code for <head>" })
  customHeadCode?: string

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "Custom code for <body>" })
  customBodyCode?: string

  @IsOptional()
  @ApiPropertyOptional({ description: "Social media links" })
  socialLinks?: {
    twitter?: string
    linkedin?: string
    facebook?: string
    instagram?: string
    glassdoor?: string
    website?: string
  }

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ description: "Show search in jobs section" })
  jobsShowSearch?: boolean
}
