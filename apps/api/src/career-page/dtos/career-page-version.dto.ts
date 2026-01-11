import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { CareerPageStatus, CareerPageVersionChangeType } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { CareerPagePerkDto, SocialLinksDto } from "./career-page.dto"

// ============================================================================
// Career Page Version List Item DTO (lightweight for listing)
// ============================================================================

export class CareerPageVersionListItemDto {
  @Expose()
  @ApiProperty({ description: "Version ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Version number" })
  versionNumber: number

  @Expose()
  @ApiProperty({ description: "Type of change", enum: CareerPageVersionChangeType })
  changeType: CareerPageVersionChangeType

  @Expose()
  @ApiPropertyOptional({ description: "Summary of changes" })
  changeSummary?: string

  @Expose()
  @ApiPropertyOptional({ description: "User ID who made the change" })
  userId?: string

  @Expose()
  @ApiPropertyOptional({ description: "User name who made the change" })
  userName?: string

  @Expose()
  @ApiProperty({ description: "Status at this version", enum: CareerPageStatus })
  status: CareerPageStatus

  @Expose()
  @ApiProperty({ description: "Version created timestamp" })
  createdAt: Date
}

// ============================================================================
// Career Page Version DTO (full snapshot)
// ============================================================================

export class CareerPageVersionDto {
  @Expose()
  @ApiProperty({ description: "Version ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Career page ID" })
  careerPageId: string

  @Expose()
  @ApiProperty({ description: "Organization ID" })
  organizationId: string

  @Expose()
  @ApiProperty({ description: "Version number" })
  versionNumber: number

  // Snapshot fields
  @Expose()
  @ApiProperty({ description: "Status at this version", enum: CareerPageStatus })
  status: CareerPageStatus

  @Expose()
  @ApiProperty({ description: "Section display order", type: [String] })
  sectionsOrder: string[]

  @Expose()
  @ApiPropertyOptional({ description: "Primary brand color (hex)" })
  primaryColor?: string

  @Expose()
  @ApiPropertyOptional({ description: "Secondary brand color (hex)" })
  secondaryColor?: string

  @Expose()
  @ApiPropertyOptional({ description: "Hero background image URL" })
  heroImageUrl?: string

  @Expose()
  @ApiPropertyOptional({ description: "Hero overlay color (hex)" })
  heroOverlayColor?: string

  @Expose()
  @ApiPropertyOptional({ description: "Hero overlay opacity (0-1)" })
  heroOverlayOpacity?: number

  @Expose()
  @ApiPropertyOptional({ description: "Hero headline text" })
  heroHeadline?: string

  @Expose()
  @ApiPropertyOptional({ description: "Hero subheadline text" })
  heroSubheadline?: string

  @Expose()
  @ApiPropertyOptional({ description: "Logo position in hero" })
  heroLogoPosition?: string

  @Expose()
  @ApiPropertyOptional({ description: "Logo size in hero" })
  heroLogoSize?: string

  @Expose()
  @ApiProperty({ description: "Show headline in hero section" })
  heroShowHeadline: boolean

  @Expose()
  @ApiProperty({ description: "Show background image in hero section" })
  heroShowBackground: boolean

  @Expose()
  @ApiPropertyOptional({ description: "About section title" })
  aboutTitle?: string

  @Expose()
  @ApiPropertyOptional({ description: "About section content (HTML)" })
  aboutContent?: string

  @Expose()
  @ApiPropertyOptional({ description: "Google Analytics tracking ID" })
  gaTrackingId?: string

  @Expose()
  @ApiPropertyOptional({ description: "Custom code for <head>" })
  customHeadCode?: string

  @Expose()
  @ApiPropertyOptional({ description: "Custom code for <body>" })
  customBodyCode?: string

  @Expose()
  @ApiPropertyOptional({ description: "Social media links", type: SocialLinksDto })
  @Type(() => SocialLinksDto)
  socialLinks?: SocialLinksDto

  @Expose()
  @ApiProperty({ description: "Show search in jobs section" })
  jobsShowSearch: boolean

  @Expose()
  @ApiProperty({ description: "Perks snapshot at this version", type: [CareerPagePerkDto] })
  @Type(() => CareerPagePerkDto)
  perksSnapshot: CareerPagePerkDto[]

  // Metadata
  @Expose()
  @ApiProperty({ description: "Type of change", enum: CareerPageVersionChangeType })
  changeType: CareerPageVersionChangeType

  @Expose()
  @ApiPropertyOptional({ description: "Summary of changes" })
  changeSummary?: string

  @Expose()
  @ApiPropertyOptional({ description: "User ID who made the change" })
  userId?: string

  @Expose()
  @ApiPropertyOptional({ description: "User name who made the change" })
  userName?: string

  @Expose()
  @ApiProperty({ description: "Version created timestamp" })
  createdAt: Date
}
