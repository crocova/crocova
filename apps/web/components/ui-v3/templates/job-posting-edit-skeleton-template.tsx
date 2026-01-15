"use client"

import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useTranslations } from "@/lib/i18n"
import { initialJobPostingFormState } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { HeaderDivider } from "../atoms/header-divider"
import { Heading } from "../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon } from "../atoms/icons"
import { ApplicationPreview } from "../molecules/application-preview"
import { JobPostingFormSkeleton } from "../molecules/job-posting-form-skeleton"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { PreviewWindowContainer } from "../organisms/preview-window-container"

// History icon component (matches EditorHeader)
function HistoryIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

// Copy icon component (matches EditorHeader)
function CopyIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
      />
    </svg>
  )
}

// External link icon component (matches EditorHeader)
function ExternalLinkIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  )
}

/**
 * Skeleton template for the job posting edit page.
 * Shows a loading state that matches the structure of JobPostingFormTemplate.
 * Includes all possible header buttons in disabled state to minimize layout shift.
 */
export function JobPostingEditSkeletonTemplate() {
  const t = useTranslations()
  const previewWindow = usePreviewWindow()

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      {/* Header - matches EditorHeader structure exactly */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="px-6 py-2.5">
          <div className="flex items-center justify-between">
            {/* Left: Title Section */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled
                className="shrink-0 text-gray-500"
              >
                <ChevronLeftIcon size="sm" />
              </Button>
              <div className="min-w-0">
                <Heading level={1} size="lg">
                  {t("jobPostings.edit")}
                </Heading>
                <p className="truncate text-xs text-gray-500">
                  {t("jobPostings.form.editSubtitle")}
                </p>
              </div>
            </div>

            {/* Right: Actions - skeleton state matching EditorHeader order */}
            <div className="flex shrink-0 items-center gap-1.5">
              {/* 1. Status Badge (skeleton) */}
              <SkeletonBox className="h-6 w-20 rounded-full" />

              {/* 2. Version History Button (disabled) */}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled
                className="gap-1 text-gray-400"
              >
                <HistoryIcon />
                {t("jobPostings.versionHistory.label")}
              </Button>

              <HeaderDivider />

              {/* 3. Copy Link (disabled) */}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled
                className="gap-1 text-gray-400"
              >
                <CopyIcon />
                {t("jobPostings.actions.copyLink")}
              </Button>

              {/* 4. Open Link (disabled) */}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled
                className="gap-1 text-gray-400"
              >
                <ExternalLinkIcon />
                {t("jobPostings.actions.openLink")}
              </Button>

              <HeaderDivider />

              {/* 5. Cancel (disabled) */}
              <Button type="button" variant="ghost" size="xs" disabled className="text-gray-400">
                {t("common.cancel")}
              </Button>

              {/* 6. Close Position placeholder (skeleton - shown for PUBLISHED) */}
              <SkeletonBox className="h-7 w-24 rounded-md" />

              {/* 7. Save Changes (disabled) */}
              <Button type="button" size="xs" variant="outline" disabled className="gap-0.5">
                {t("common.saveChanges")}
                <ChevronRightIcon size="xs" />
              </Button>

              {/* 8. Publish (disabled) */}
              <Button
                type="button"
                size="xs"
                disabled
                className="gap-0.5 bg-[#a800b7] text-white opacity-50"
              >
                {t("jobPostings.actions.publish")}
                <ChevronRightIcon size="xs" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content - Split Panel */}
      <div className="flex h-[calc(100vh-48px)] overflow-hidden">
        {/* Form Panel with skeleton */}
        <div
          className="min-w-0 overflow-y-auto border-r border-gray-200 bg-gray-50"
          style={{ width: "33%" }}
        >
          <JobPostingFormSkeleton />
        </div>

        {/* Drag Handle */}
        <div className="relative z-[5] flex">
          <div className="relative h-full w-1 bg-gray-800">
            {/* Three-dot indicator - top quarter */}
            <div className="pointer-events-none absolute top-1/4 left-1/2 flex -translate-x-1/2 flex-col gap-1">
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
            </div>
            {/* Three-dot indicator - bottom */}
            <div className="pointer-events-none absolute top-3/4 left-1/2 flex -translate-x-1/2 flex-col gap-1">
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
            </div>
          </div>
        </div>

        {/* Preview Panel - shows real structure with empty content */}
        <div className="relative flex h-full flex-1 flex-col overflow-hidden">
          <PreviewWindowContainer
            windowState={previewWindow.previewWindowState}
            animationState={previewWindow.animationState}
            onClose={previewWindow.handleWindowClose}
            onMinimize={previewWindow.handleWindowMinimize}
            onMaximize={previewWindow.handleWindowMaximize}
            onRestore={previewWindow.handleWindowRestore}
            title={t("jobPostings.preview.title")}
            url={t("jobPostings.preview.url")}
            backgroundGradientId="job-posting-sky"
            reopenLabel={t("jobPostings.preview.openPreview")}
            windowRef={previewWindow.windowRef}
          >
            <ApplicationPreview formState={initialJobPostingFormState} sortableItems={[]} />
          </PreviewWindowContainer>
        </div>
      </div>
    </div>
  )
}
