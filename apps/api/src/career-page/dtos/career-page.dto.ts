import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { CareerPageStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

// ============================================================================
// Social Links DTO
// ============================================================================

export class SocialLinksDto {
  @Expose()
  @ApiPropertyOptional({ description: "Twitter/X profile URL" })
  twitter?: string

  @Expose()
  @ApiPropertyOptional({ description: "LinkedIn company page URL" })
  linkedin?: string

  @Expose()
  @ApiPropertyOptional({ description: "Facebook page URL" })
  facebook?: string

  @Expose()
  @ApiPropertyOptional({ description: "Instagram profile URL" })
  instagram?: string

  @Expose()
  @ApiPropertyOptional({ description: "Glassdoor company page URL" })
  glassdoor?: string

  @Expose()
  @ApiPropertyOptional({ description: "Company website URL" })
  website?: string
}

// ============================================================================
// Career Page Perk DTO
// ============================================================================

export class CareerPagePerkDto {
  @Expose()
  @ApiProperty({ description: "Perk ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Icon name or emoji" })
  icon: string

  @Expose()
  @ApiProperty({ description: "Perk title" })
  title: string

  @Expose()
  @ApiPropertyOptional({ description: "Perk description" })
  description?: string

  @Expose()
  @ApiProperty({ description: "Display order" })
  order: number
}

// ============================================================================
// Career Page DTO
// ============================================================================

export class CareerPageDto {
  @Expose()
  @ApiProperty({ description: "Career page ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Organization ID" })
  organizationId: string

  @Expose()
  @ApiProperty({ description: "Career page status", enum: CareerPageStatus })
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
  @ApiPropertyOptional({ description: "Logo position in hero: top, center, hidden" })
  heroLogoPosition?: string

  @Expose()
  @ApiPropertyOptional({ description: "Logo size in hero: small, medium, large" })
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
  @ApiProperty({ description: "Created timestamp" })
  createdAt: Date

  @Expose()
  @ApiProperty({ description: "Updated timestamp" })
  updatedAt: Date
}

// ============================================================================
// Career Page With Details DTO (includes perks)
// ============================================================================

export class CareerPageWithDetailsDto extends CareerPageDto {
  @Expose()
  @ApiProperty({ description: "Perks/benefits", type: [CareerPagePerkDto] })
  @Type(() => CareerPagePerkDto)
  perks: CareerPagePerkDto[]
}

// ============================================================================
// Public Career Page DTO (for public viewing)
// ============================================================================

export class PublicCareerPageDto {
  @Expose()
  @ApiProperty({ description: "Career page ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Organization name" })
  organizationName: string

  @Expose()
  @ApiPropertyOptional({ description: "Organization logo URL" })
  organizationLogo?: string

  @Expose()
  @ApiProperty({ description: "Organization slug" })
  organizationSlug: string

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
  @ApiPropertyOptional({ description: "Logo position in hero: top, center, hidden" })
  heroLogoPosition?: string

  @Expose()
  @ApiPropertyOptional({ description: "Logo size in hero: small, medium, large" })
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
  @ApiPropertyOptional({ description: "Social media links", type: SocialLinksDto })
  @Type(() => SocialLinksDto)
  socialLinks?: SocialLinksDto

  @Expose()
  @ApiProperty({ description: "Show search in jobs section" })
  jobsShowSearch: boolean

  @Expose()
  @ApiProperty({ description: "Perks/benefits", type: [CareerPagePerkDto] })
  @Type(() => CareerPagePerkDto)
  perks: CareerPagePerkDto[]

  @Expose()
  @ApiPropertyOptional({ description: "Google Analytics tracking ID" })
  gaTrackingId?: string

  @Expose()
  @ApiPropertyOptional({ description: "Custom code for <head>" })
  customHeadCode?: string

  @Expose()
  @ApiPropertyOptional({ description: "Custom code for <body>" })
  customBodyCode?: string
}

// ============================================================================
// Public Job Posting Summary (for career page job listings)
// ============================================================================

export class PublicJobPostingSummaryDto {
  @Expose()
  @ApiProperty({ description: "Job posting ID" })
  id: string

  @Expose()
  @ApiProperty({ description: "Job title" })
  title: string

  @Expose()
  @ApiPropertyOptional({ description: "Department name" })
  departmentName?: string

  @Expose()
  @ApiProperty({ description: "Locations", type: [Object] })
  locations: { cityName?: string; countryName: string; isRemote: boolean }[]

  @Expose()
  @ApiProperty({ description: "Created timestamp" })
  createdAt: Date
}
