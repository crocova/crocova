"use client"

import { useSidebar } from "@/contexts/sidebar"
import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useTranslations } from "@/lib/i18n"
import { initialJobPostingFormState } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronRightIcon } from "../atoms/icons"
import { ApplicationPreview } from "../molecules/application-preview"
import { JobPostingFormSkeleton } from "../molecules/job-posting-form-skeleton"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { PreviewWindowContainer } from "../organisms/preview-window-container"
import { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from "../organisms/sidebar"

/**
 * Skeleton template for the job posting edit page.
 * Shows a loading state that matches the structure of JobPostingFormTemplate.
 */
export function JobPostingEditSkeletonTemplate() {
  const { collapsed: sidebarCollapsed } = useSidebar()
  const t = useTranslations()
  const previewWindow = usePreviewWindow()

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      {/* Header - matches JobPostingFormTemplate header */}
      <div
        className="sticky top-0 z-10 border-b border-gray-200 bg-white transition-all duration-300"
        style={{
          marginLeft: -sidebarWidth,
          paddingLeft: sidebarWidth + 24,
        }}
      >
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between">
            <div>
              <Heading level={1} size="xl">
                {t("jobPostings.edit")}
              </Heading>
              <p className="mt-0.5 text-sm text-gray-500">{t("jobPostings.form.editSubtitle")}</p>
            </div>

            {/* Header Actions - skeleton state */}
            <div className="flex items-center gap-2">
              {/* Status badge skeleton */}
              <SkeletonBox className="h-8 w-24 rounded-full" />
              <div className="mx-1 h-6 w-px bg-gray-200" />

              {/* Buttons (disabled during load) */}
              <Button type="button" variant="ghost" size="sm" disabled>
                {t("common.cancel")}
              </Button>
              <Button type="button" size="sm" variant="outline" disabled>
                {t("common.saveChanges")}
              </Button>
              <Button type="button" size="sm" disabled className="gap-1 bg-[#a800b7]">
                {t("jobPostings.actions.publish")}
                <ChevronRightIcon size="sm" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content - Split Panel */}
      <div className="flex h-[calc(100vh-73px)] overflow-hidden">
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
            <ApplicationPreview formState={initialJobPostingFormState} customFields={[]} />
          </PreviewWindowContainer>
        </div>
      </div>
    </div>
  )
}
