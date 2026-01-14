"use client"

import { CareerPage } from "@/components/ui-v3/pages"
import type { CareerPageData, JobPosting } from "@/components/ui-v3/pages"
import { useTranslations } from "@/lib/i18n"

// Types for the preview (matching client.tsx form state)
interface Perk {
  id: string
  icon: string
  title: string
  description?: string
  order: number
}

interface SocialLinks {
  twitter?: string
  linkedin?: string
  facebook?: string
  instagram?: string
  glassdoor?: string
  website?: string
}

export interface CareerPageFormData {
  id: string
  organizationId: string
  status: "DRAFT" | "PUBLISHED"
  sectionsOrder: string[]
  primaryColor?: string
  secondaryColor?: string
  heroImageUrl?: string
  heroOverlayColor?: string
  heroOverlayOpacity?: number
  heroHeadline?: string
  heroSubheadline?: string
  heroLogoPosition?: string
  heroLogoSize?: string
  heroShowHeadline?: boolean
  heroShowBackground?: boolean
  aboutTitle?: string
  aboutContent?: string
  gaTrackingId?: string
  customHeadCode?: string
  customBodyCode?: string
  socialLinks?: SocialLinks
  jobsShowSearch: boolean
  perks: Perk[]
}

interface CareerPagePreviewProps {
  readonly data: CareerPageFormData
  readonly organizationName: string
  readonly organizationLogo?: string
  readonly organizationSlug?: string
}

// =============================================================================
// Empty State
// =============================================================================

function EmptyPreview() {
  const t = useTranslations()

  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-sm bg-gray-100">
        <svg
          className="h-8 w-8 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
      </div>
      <p className="mb-1 text-sm font-medium text-gray-900">{t("careerPage.preview.emptyTitle")}</p>
      <p className="max-w-[200px] text-xs text-gray-500">
        {t("careerPage.preview.emptyDescription")}
      </p>
    </div>
  )
}

// =============================================================================
// Main Component
// =============================================================================

/**
 * Career Page Preview Component
 *
 * Thin wrapper that renders the shared CareerPage component in preview mode.
 * Converts form data to CareerPageData format and provides mock jobs data.
 *
 * This follows the same pattern as ApplicationPreview for job postings,
 * ensuring the preview matches the public page 100%.
 */
export function CareerPagePreview({
  data,
  organizationName,
  organizationLogo,
  organizationSlug = "preview",
}: CareerPagePreviewProps) {
  const t = useTranslations()

  // Check if there's any content to preview
  const hasContent =
    data.heroHeadline || data.aboutTitle || data.aboutContent || data.perks.length > 0

  // Show empty state if no content
  if (!hasContent) {
    return <EmptyPreview />
  }

  // Mock jobs for preview
  const mockJobs: JobPosting[] = [
    {
      id: "1",
      title: t("careerPage.public.mockJob1"),
      departmentName: "Engineering",
      locations: [{ countryName: "Remote", isRemote: true }],
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      title: t("careerPage.public.mockJob2"),
      departmentName: "Product",
      locations: [{ cityName: "New York", countryName: "US", isRemote: false }],
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      title: t("careerPage.public.mockJob3"),
      departmentName: "Design",
      locations: [{ cityName: "London", countryName: "UK", isRemote: false }],
      createdAt: new Date().toISOString(),
    },
  ]

  // Convert form data to CareerPageData format
  const careerPageData: CareerPageData = {
    id: data.id,
    organizationName,
    organizationLogo,
    organizationSlug,
    sectionsOrder: data.sectionsOrder,
    primaryColor: data.primaryColor,
    secondaryColor: data.secondaryColor,
    heroImageUrl: data.heroImageUrl,
    heroOverlayColor: data.heroOverlayColor,
    heroOverlayOpacity: data.heroOverlayOpacity,
    heroHeadline: data.heroHeadline,
    heroSubheadline: data.heroSubheadline,
    heroLogoPosition: data.heroLogoPosition,
    heroLogoSize: data.heroLogoSize,
    heroShowHeadline: data.heroShowHeadline,
    heroShowBackground: data.heroShowBackground,
    aboutTitle: data.aboutTitle,
    aboutContent: data.aboutContent,
    socialLinks: data.socialLinks,
    jobsShowSearch: data.jobsShowSearch,
    perks: data.perks,
    gaTrackingId: data.gaTrackingId,
    customHeadCode: data.customHeadCode,
    customBodyCode: data.customBodyCode,
  }

  return <CareerPage data={careerPageData} jobs={mockJobs} locale="en" mode="preview" />
}
