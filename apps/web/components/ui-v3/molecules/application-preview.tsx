"use client"

import { type RefObject } from "react"

import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JobPageProps, JobPostingFormState, SortableFormItem } from "@/types/job-posting"
import { isCustomFieldItem, isQuestionGroupRefItem } from "@/types/job-posting"

import { ClassicJobPage, ModernJobPage } from "../pages"

interface ApplicationPreviewProps {
  readonly formState: JobPostingFormState
  readonly sortableItems: SortableFormItem[]
  readonly className?: string
  readonly scrollRef?: RefObject<HTMLDivElement | null>
}

/**
 * ApplicationPreview - Renders real page components in preview mode
 *
 * This is a thin wrapper that:
 * 1. Converts form state to JobPageProps
 * 2. Renders the appropriate layout component (Classic or Modern)
 * 3. Passes mode="preview" to disable form interactions
 */
export function ApplicationPreview({
  formState,
  sortableItems,
  className,
  scrollRef,
}: ApplicationPreviewProps) {
  const { currentOrganization } = useOrganization()

  // Compute separate arrays for backward compatibility (needed for some components)
  const customFields = sortableItems.filter(isCustomFieldItem).map((item) => item.data)
  const questionGroupReferences = sortableItems
    .filter(isQuestionGroupRefItem)
    .map((item) => ({ ...item.data, order: item.order }))

  const hasContent =
    formState.title ||
    formState.description ||
    formState.departmentName ||
    formState.locations.length > 0

  const layout = formState.previewLayout || "classic"

  // Convert locations to display format (compatible with JobPostingLocationDto)
  // Use names from form state (same approach as title, description, departmentName)
  const locationsWithNames = formState.locations.map((loc) => ({
    id: "",
    cityId: loc.cityId ?? null,
    countryId: loc.countryId,
    isRemote: loc.isRemote ?? false,
    cityName: "cityName" in loc ? (loc.cityName as string | null) : null,
    countryName: "countryName" in loc ? (loc.countryName as string | null) : null,
  }))

  // Convert form state to page props
  const pageProps: JobPageProps = {
    title: formState.title,
    description: formState.description,
    departmentName: formState.departmentName || undefined,
    locations: locationsWithNames.length > 0 ? locationsWithNames : undefined,
    organizationName: currentOrganization?.name,
    organizationLogo: currentOrganization?.logo,
    fixedFields: formState.fixedFields,
    fixedFieldsOrder: formState.fixedFieldsOrder,
    customFields,
    questionGroupReferences,
    sortableItems, // Pass unified items for correct order rendering
    fastTrack: formState.fastTrack,
    mode: "preview",
    careersUrl: "#", // Placeholder URL to show back arrow in preview
  }

  // Render preview content based on state
  function renderPreviewContent() {
    if (!hasContent) {
      return <EmptyPreview />
    }

    // Render the layout component directly (logo and arrow are inside the component)
    if (layout === "modern") {
      return <ModernJobPage {...pageProps} />
    }
    return <ClassicJobPage {...pageProps} />
  }

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {renderPreviewContent()}
      </div>
    </div>
  )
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
      <p className="mb-1 text-sm font-medium text-gray-900">
        {t("jobPostings.preview.emptyTitle")}
      </p>
      <p className="max-w-[200px] text-xs text-gray-500">
        {t("jobPostings.preview.emptyDescription")}
      </p>
    </div>
  )
}
