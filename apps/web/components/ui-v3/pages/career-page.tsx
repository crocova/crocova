"use client"

import { useMemo, useState } from "react"
import { HiChevronUp } from "react-icons/hi"
import Link from "next/link"

import createDOMPurify from "isomorphic-dompurify"

import { Dropdown } from "@/components/ui-v3/atoms/dropdown"
import { ChevronRightIcon } from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"
import { PerkIcon } from "@/lib/perk-icons"
import { SOCIAL_ICONS, SocialIcon } from "@/lib/social-icons"
import { cn, getContrastTextColor } from "@/lib/utils"

// =============================================================================
// Types
// =============================================================================

interface SocialLinks {
  twitter?: string
  linkedin?: string
  facebook?: string
  instagram?: string
  glassdoor?: string
  website?: string
}

interface Perk {
  id: string
  icon: string
  title: string
  description?: string
  order: number
}

export interface JobPosting {
  id: string
  title: string
  departmentName?: string
  locations: { cityName?: string; countryName: string; isRemote: boolean }[]
  createdAt: string
}

export interface CareerPageData {
  id: string
  organizationName: string
  organizationLogo?: string
  organizationSlug: string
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
  socialLinks?: SocialLinks
  jobsShowSearch: boolean
  perks: Perk[]
  gaTrackingId?: string
  customHeadCode?: string
  customBodyCode?: string
}

export interface CareerPageProps {
  readonly data: CareerPageData
  readonly jobs: JobPosting[]
  readonly locale: string
  readonly mode: "public" | "preview"
}

// =============================================================================
// Hero Section - Compact Design
// =============================================================================

function HeroSection({ data }: { readonly data: CareerPageData }) {
  const hasBackground = (data.heroShowBackground ?? true) && Boolean(data.heroImageUrl)
  const overlayOpacity = data.heroOverlayOpacity ?? 0.5
  const primaryColor = data.primaryColor || "#fcfcfd"
  const logoPosition = data.heroLogoPosition || "top"
  const logoSize = data.heroLogoSize || "medium"
  const showLogo = data.organizationLogo && logoPosition !== "hidden"

  // Auto-contrast: determine text color based on background
  const textColor = hasBackground ? "white" : getContrastTextColor(primaryColor)
  const textColorClass = textColor === "white" ? "text-white" : "text-gray-900"
  const textColorMuted = textColor === "white" ? "text-white/90" : "text-gray-700"

  // Logo size classes (top position)
  const logoSizeClasses = {
    small: "h-16", // 64px (was medium)
    medium: "h-24", // 96px (was large)
    large: "h-32", // 128px (new bigger)
  }

  // Bigger sizes for profile/center position
  const profileLogoSizeClasses = {
    small: "h-24", // 96px (was medium)
    medium: "h-32", // 128px (was large)
    large: "h-40", // 160px (new bigger)
  }

  const logoClass =
    logoPosition === "center"
      ? profileLogoSizeClasses[logoSize as keyof typeof profileLogoSizeClasses] ||
        profileLogoSizeClasses.medium
      : logoSizeClasses[logoSize as keyof typeof logoSizeClasses] || logoSizeClasses.medium

  return (
    <section
      className={cn(
        "relative flex min-h-[200px] items-center justify-center",
        logoPosition === "center" && "pb-16"
      )}
      style={{
        backgroundColor: hasBackground ? undefined : primaryColor,
      }}
    >
      {/* Background Image */}
      {hasBackground && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${data.heroImageUrl})` }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: data.heroOverlayColor || "#000000",
              opacity: overlayOpacity,
            }}
          />
        </>
      )}

      {/* Logo - Profile Position (LinkedIn style) */}
      {showLogo && logoPosition === "center" && (
        <div className="absolute -bottom-10 left-6 z-30">
          <div className="rounded-xl border-4 border-white bg-white shadow-lg">
            <img
              src={data.organizationLogo}
              alt={data.organizationName}
              className={`${logoClass} w-auto rounded-xl object-contain`}
            />
          </div>
        </div>
      )}

      {/* Content */}
      <div className={cn("relative z-10 mx-auto max-w-2xl px-4 py-8 text-center", textColorClass)}>
        {/* Logo - Top Position */}
        {showLogo && logoPosition === "top" && (
          <div className="mb-4">
            <img
              src={data.organizationLogo}
              alt={data.organizationName}
              className={cn("mx-auto w-auto rounded bg-white/10 p-1", logoClass)}
            />
          </div>
        )}

        {/* Headline - Compact */}
        {data.heroHeadline && <h1 className="mb-2 text-2xl font-bold">{data.heroHeadline}</h1>}

        {/* Subheadline - Compact */}
        {data.heroSubheadline && (
          <p className={cn("mb-4 text-sm", textColorMuted)}>{data.heroSubheadline}</p>
        )}
      </div>
    </section>
  )
}

// =============================================================================
// Social Links Bar - Below Hero
// =============================================================================

function SocialLinksBar({ data }: { readonly data: CareerPageData }) {
  const socialLinks = data.socialLinks
  if (!socialLinks) return null

  // Filter to only links that have values
  const links = Object.entries(socialLinks).filter(([_, url]) => url)
  if (links.length === 0) return null

  return (
    <section className="bg-[#fcfcfd] py-4">
      <div className="mx-auto max-w-2xl px-4">
        <div className="flex items-center justify-center gap-4">
          {links.map(([platform, url]) => (
            <a
              key={platform}
              href={url as string}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 transition-colors hover:text-gray-600"
              aria-label={SOCIAL_ICONS[platform]?.label || platform}
            >
              <SocialIcon name={platform} className="h-5 w-5" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

// =============================================================================
// About Section - Compact Design
// =============================================================================

/**
 * Process content for HTML rendering.
 * - If content is already HTML (has <p> tags), preserve empty paragraphs
 * - If content is plain text with \n, convert to <br> tags
 */
function processAboutContent(content: string): string {
  if (!content) return ""

  // Check if content is already HTML (has paragraph or heading tags)
  const isHtml = /<(p|h[1-6]|div|ul|ol|li|br)\b/i.test(content)

  if (isHtml) {
    // Already HTML - preserve empty paragraphs by adding <br>
    // Match <p> with any attributes (like style="...") followed by </p>
    return content.replace(/<p([^>]*)>\s*<\/p>/g, "<p$1><br></p>")
  }

  // Plain text - convert newlines to <br> tags
  return content
    .split("\n")
    .map((line) => (line.trim() === "" ? "<br>" : line))
    .join("<br>")
}

function AboutSection({ data }: { readonly data: CareerPageData }) {
  if (!data.aboutTitle && !data.aboutContent) return null

  // Sanitize HTML content to prevent XSS while preserving formatting
  const sanitizedContent = data.aboutContent
    ? createDOMPurify.sanitize(processAboutContent(data.aboutContent))
    : ""

  return (
    <section className="bg-[#fcfcfd] py-6">
      <div className="mx-auto max-w-2xl px-4">
        {data.aboutTitle && (
          <h2 className="mb-4 text-lg font-bold text-gray-900">{data.aboutTitle}</h2>
        )}
        {data.aboutContent && (
          <div
            className="max-w-none text-gray-600 [&_p]:my-2 [&_p]:min-h-[1.5em] [&_p]:leading-relaxed [&_p_br:only-child]:block [&_p:empty]:block [&_p:has(br:only-child)]:min-h-[1em]"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />
        )}
      </div>
    </section>
  )
}

// =============================================================================
// Perks Section - Compact Design
// =============================================================================

function PerksSection({
  data,
  t,
}: {
  readonly data: CareerPageData
  readonly t: (key: string) => string
}) {
  const [isExpanded, setIsExpanded] = useState(true)

  if (data.perks.length === 0) return null

  const sortedPerks = [...data.perks].sort((a, b) => a.order - b.order)

  return (
    <section className="bg-gray-50/50 py-6">
      <div className="mx-auto max-w-2xl px-4">
        {/* Collapsible Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex w-full items-center justify-between"
        >
          <h2 className="text-base font-semibold text-gray-900">
            {t("careerPage.public.perksTitle")}
          </h2>
          <HiChevronUp
            className={cn(
              "h-5 w-5 text-gray-500 transition-transform duration-200",
              !isExpanded && "rotate-180"
            )}
          />
        </button>

        {/* Collapsible Content - Two column list */}
        {isExpanded && (
          <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3">
            {sortedPerks.map((perk) => (
              <div key={perk.id} className="flex items-center gap-3">
                <PerkIcon name={perk.icon} className="h-5 w-5 flex-shrink-0 text-gray-500" />
                <span className="text-sm text-gray-700">{perk.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

// =============================================================================
// Jobs Section - With Filters and Grouping
// =============================================================================

function JobsSection({
  data,
  jobs,
  locale,
  mode,
}: {
  readonly data: CareerPageData
  readonly jobs: JobPosting[]
  readonly locale: string
  readonly mode: "public" | "preview"
}) {
  const t = useTranslations()
  const [searchQuery, setSearchQuery] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("")
  const [locationFilter, setLocationFilter] = useState("")

  // Build department filter options with counts
  const departmentOptions = useMemo(() => {
    const counts = new Map<string, number>()
    jobs.forEach((job) => {
      const dept = job.departmentName || t("careerPage.public.otherDepartment")
      counts.set(dept, (counts.get(dept) || 0) + 1)
    })
    const options: { value: string; label: string }[] = [
      { value: "", label: t("careerPage.public.allDepartments") },
    ]
    Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([name, count]) => {
        options.push({ value: name, label: `${name} (${count})` })
      })
    return options
  }, [jobs, t])

  // Build location filter options with counts
  const locationOptions = useMemo(() => {
    const counts = new Map<string, number>()
    jobs.forEach((job) => {
      job.locations.forEach((loc) => {
        const key = loc.isRemote ? "Remote" : loc.cityName || loc.countryName
        counts.set(key, (counts.get(key) || 0) + 1)
      })
    })
    const options: { value: string; label: string }[] = [
      { value: "", label: t("careerPage.public.allLocations") },
    ]
    Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([name, count]) => {
        options.push({ value: name, label: `${name} (${count})` })
      })
    return options
  }, [jobs, t])

  // Filter jobs by all criteria
  const filteredJobs = useMemo(() => {
    if (mode === "preview") return jobs

    return jobs.filter((job) => {
      // Text search
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matches =
          job.title.toLowerCase().includes(query) ||
          job.departmentName?.toLowerCase().includes(query) ||
          job.locations.some(
            (loc) =>
              loc.cityName?.toLowerCase().includes(query) ||
              loc.countryName.toLowerCase().includes(query)
          )
        if (!matches) return false
      }

      // Department filter
      if (departmentFilter) {
        const jobDept = job.departmentName || t("careerPage.public.otherDepartment")
        if (jobDept !== departmentFilter) return false
      }

      // Location filter
      if (locationFilter) {
        const hasLocation = job.locations.some((loc) =>
          loc.isRemote
            ? locationFilter === "Remote"
            : loc.cityName === locationFilter || loc.countryName === locationFilter
        )
        if (!hasLocation) return false
      }

      return true
    })
  }, [jobs, mode, searchQuery, departmentFilter, locationFilter, t])

  // Group jobs by department
  const groupedJobs = useMemo(() => {
    const groups = new Map<string, JobPosting[]>()
    filteredJobs.forEach((job) => {
      const dept = job.departmentName || t("careerPage.public.otherDepartment")
      if (!groups.has(dept)) groups.set(dept, [])
      groups.get(dept)!.push(job)
    })
    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [filteredJobs, t])

  const hasFilters = departmentFilter || locationFilter || searchQuery
  const resetFilters = () => {
    setDepartmentFilter("")
    setLocationFilter("")
    setSearchQuery("")
  }

  return (
    <section id="jobs" className="bg-[#fcfcfd] py-8">
      <div className="mx-auto max-w-2xl px-4">
        {/* Header with count */}
        <h2 className="mb-6 text-xl font-bold text-gray-900">
          {t("careerPage.public.openPositions")}{" "}
          <span className="font-normal text-gray-500">({filteredJobs.length})</span>
        </h2>

        {/* Filters Row */}
        <div className="mb-6 space-y-4">
          {/* Filters header with reset */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              {t("careerPage.public.filters")}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
                disabled={mode === "preview"}
              >
                <svg className="h-4 w-4" viewBox="0 0 512 512" fill="currentColor">
                  <path d="M28.485 28.485L80.65 80.65C125.525 35.767 187.515 8 255.999 8 392.66 8 504.1 119.525 504 256.185 503.9 393.067 392.905 504 256 504c-63.926 0-122.202-24.187-166.178-63.908-5.113-4.618-5.353-12.561-.482-17.433l19.738-19.738c4.498-4.498 11.753-4.785 16.501-.552C160.213 433.246 205.895 452 256 452c108.321 0 196-87.662 196-196 0-108.321-87.662-196-196-196-54.163 0-103.157 21.923-138.614 57.386l54.128 54.129c7.56 7.56 2.206 20.485-8.485 20.485H20c-6.627 0-12-5.373-12-12V36.971c0-10.691 12.926-16.045 20.485-8.486z" />
                </svg>
                {t("careerPage.public.resetFilters")}
              </button>
            )}
          </div>

          {/* Filter dropdowns */}
          <div className="flex flex-wrap gap-3">
            {/* Department filter */}
            <Dropdown
              options={departmentOptions}
              value={departmentFilter}
              onChange={setDepartmentFilter}
              size="sm"
              disabled={mode === "preview"}
            />

            {/* Location filter */}
            <Dropdown
              options={locationOptions}
              value={locationFilter}
              onChange={setLocationFilter}
              size="sm"
              disabled={mode === "preview"}
            />
          </div>

          {/* Search bar */}
          {data.jobsShowSearch && (
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("careerPage.public.searchPlaceholder")}
              className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm focus:border-gray-400 focus:ring-1 focus:ring-gray-400 focus:outline-none"
              readOnly={mode === "preview"}
            />
          )}
        </div>

        {/* Jobs List - Grouped by Department */}
        {filteredJobs.length === 0 ? (
          <div className="rounded-lg bg-gray-50 py-12 text-center">
            <p className="text-sm text-gray-500">{t("careerPage.public.noOpenPositions")}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedJobs.map(([department, deptJobs]) => (
              <div key={department}>
                {/* Department header */}
                <h3 className="mb-3 text-base font-semibold text-gray-900">{department}</h3>
                {/* Jobs in department */}
                <div className="space-y-3">
                  {deptJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      locale={locale}
                      mode={mode}
                      secondaryColor={data.secondaryColor}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function JobCard({
  job,
  locale,
  mode,
  secondaryColor,
}: {
  readonly job: JobPosting
  readonly locale: string
  readonly mode: "public" | "preview"
  readonly secondaryColor?: string
}) {
  const hoverColor = secondaryColor || "#a800b7"

  // Check if any location is remote
  const hasRemote = job.locations.some((loc) => loc.isRemote)

  // Get first non-remote location for display
  const physicalLocation = job.locations.find((loc) => !loc.isRemote)
  function getLocationText() {
    if (!physicalLocation) return null
    if (physicalLocation.cityName) {
      return `${physicalLocation.cityName}, ${physicalLocation.countryName}`
    }
    return physicalLocation.countryName
  }
  const locationText = getLocationText()

  const cardClasses = cn(
    // Base card styles
    "group relative block w-full",
    "rounded-sm border border-gray-200 bg-white",
    "px-5 py-4",
    // Hover state
    "transition-all duration-200",
    "hover:border-gray-300 hover:shadow-sm",
    // Focus state for accessibility
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
  )

  const content = (
    <div className="flex items-start justify-between gap-4">
      {/* Left: Title and metadata */}
      <div className="min-w-0 flex-1">
        {/* Job Title */}
        <h4
          className="font-primary text-base font-semibold text-gray-900 transition-colors duration-200 group-hover:text-[var(--hover-color)]"
          style={{ "--hover-color": hoverColor } as React.CSSProperties}
        >
          {job.title}
        </h4>

        {/* Metadata row */}
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
          {/* Department */}
          {job.departmentName && <span>{job.departmentName}</span>}

          {/* Separator */}
          {job.departmentName && (locationText || hasRemote) && (
            <span className="text-gray-300">&middot;</span>
          )}

          {/* Physical location */}
          {locationText && <span>{locationText}</span>}

          {/* Remote indicator */}
          {hasRemote && (
            <>
              {locationText && <span className="text-gray-300">&middot;</span>}
              <span>Remote</span>
            </>
          )}
        </div>
      </div>

      {/* Right: Arrow indicator (desktop only) */}
      <div
        className={cn(
          "hidden items-center sm:flex",
          "text-gray-400",
          "opacity-0 group-hover:opacity-100",
          "translate-x-0 group-hover:translate-x-1",
          "transition-all duration-200"
        )}
      >
        <ChevronRightIcon size="sm" />
      </div>
    </div>
  )

  // In preview mode, render a non-interactive div
  if (mode === "preview") {
    return <div className={cardClasses}>{content}</div>
  }

  // In public mode, render a Link
  return (
    <Link href={`/${locale}/jobs/${job.id}`} className={cardClasses}>
      {content}
    </Link>
  )
}

// =============================================================================
// Footer
// =============================================================================

function Footer({ t }: { readonly t: (key: string) => string }) {
  return (
    <footer className="bg-[#fcfcfd]">
      {/* Full-width border */}
      <div className="border-t border-gray-200" />
      <div className="mx-auto max-w-2xl px-4 py-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Powered by Crocova */}
          <a
            href="https://crocova.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600"
          >
            <span>{t("jobPageFooter.poweredBy")}</span>
            <span className="font-medium">Crocova</span>
          </a>

          {/* Legal Links */}
          <div className="flex items-center gap-4 text-sm">
            <a href="#" className="text-gray-400 hover:text-gray-600">
              {t("jobPageFooter.privacyPolicy")}
            </a>
            <a href="#" className="text-gray-400 hover:text-gray-600">
              {t("jobPageFooter.termsOfService")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

// =============================================================================
// Main Career Page Component - Compact Design
// =============================================================================

/**
 * CareerPage - Shared career page component used by both public page and preview.
 *
 * This component renders the complete career page with a compact, clean design.
 * It uses the same styling for both preview and public modes, ensuring 100% consistency.
 *
 * @example
 * ```tsx
 * // In public page:
 * <CareerPage data={careerPageData} jobs={realJobs} locale={locale} mode="public" />
 *
 * // In preview:
 * <CareerPage data={formData} jobs={mockJobs} locale="en" mode="preview" />
 * ```
 */
export function CareerPage({ data, jobs, locale, mode }: CareerPageProps) {
  const t = useTranslations()

  // Define section order
  const defaultOrder = ["hero", "about", "perks", "jobs"]
  const sectionsOrder = data.sectionsOrder?.length > 0 ? data.sectionsOrder : defaultOrder

  // Render sections based on order
  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case "hero":
        return <HeroSection key="hero" data={data} />
      case "about":
        return <AboutSection key="about" data={data} />
      case "perks":
        return <PerksSection key="perks" data={data} t={t} />
      case "jobs":
        return <JobsSection key="jobs" data={data} jobs={jobs} locale={locale} mode={mode} />
      default:
        return null
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#fcfcfd]">
      {/* Content area - grows to push footer down */}
      <div className="flex-1">
        {/* Hero always first */}
        <HeroSection data={data} />

        {/* Social links bar right after hero */}
        <SocialLinksBar data={data} />

        {/* Remaining sections (skip hero since it's rendered above) */}
        {sectionsOrder.filter((s) => s !== "hero").map(renderSection)}
      </div>
      {/* Footer - always at bottom */}
      <Footer t={t} />
    </div>
  )
}
