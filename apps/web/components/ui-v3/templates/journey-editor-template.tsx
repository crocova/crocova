"use client"

import { useEffect, useState } from "react"

import type { JobPostingSummaryDto } from "@crocova/types"

import type { JourneyBuilderReturn } from "@/hooks/use-journey-builder"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JourneyFormErrors } from "@/types/journey"
import { JOURNEY_STATUS_META } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronRightIcon } from "../atoms/icons"
import { JourneyBuilderCanvas } from "../organisms/journey-builder/canvas"
import { CopilotPanel } from "../organisms/journey-builder/copilot-panel"
import { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from "../organisms/sidebar"

interface JourneyEditorTemplateProps {
  // Mode
  mode: "create" | "edit"
  journeyId?: string

  // Journey builder hook return
  builder: JourneyBuilderReturn

  // Form errors
  errors: JourneyFormErrors

  // Job postings for trigger configuration
  jobPostings: JobPostingSummaryDto[]
  isLoadingJobPostings: boolean

  // Loading states
  isSubmitting: boolean

  // Actions
  onSubmit: () => void
  onCancel: () => void
  onActivate?: () => void
  onPause?: () => void
  isChangingStatus?: boolean
}

export function JourneyEditorTemplate({
  mode,
  builder,
  errors,
  jobPostings,
  isLoadingJobPostings,
  isSubmitting,
  onSubmit,
  onCancel,
  onActivate,
  onPause,
  isChangingStatus,
}: JourneyEditorTemplateProps) {
  const t = useTranslations()
  const { formState } = builder

  // Sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Sync with sidebar collapse state
  useEffect(() => {
    const checkCollapsed = () => {
      const saved = localStorage.getItem("sidebar-collapsed")
      if (saved) {
        try {
          setSidebarCollapsed(JSON.parse(saved))
        } catch {
          // Ignore malformed localStorage data
        }
      }
    }
    checkCollapsed()
    window.addEventListener("storage", checkCollapsed)
    return () => window.removeEventListener("storage", checkCollapsed)
  }, [])

  const title = mode === "create" ? "Create Journey" : "Edit Journey"
  const subtitle =
    mode === "create"
      ? "Define your automated workflow sequence"
      : "Modify your journey configuration"

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH
  const status = formState.status
  const statusMeta = JOURNEY_STATUS_META[status]

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      {/* Header */}
      <div
        className="sticky top-0 z-10 border-b border-gray-200 bg-white transition-all duration-300"
        style={{
          marginLeft: -sidebarWidth,
          paddingLeft: sidebarWidth + 24,
        }}
      >
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between">
            {/* Title Section */}
            <div>
              <Heading level={1} size="xl">
                {title}
              </Heading>
              <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-2">
              {/* Status Badge - only for edit mode */}
              {mode === "edit" && (
                <>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
                      statusMeta.colorClass
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        status === "ACTIVE" && "bg-green-500",
                        status === "DRAFT" && "bg-amber-500",
                        status === "PAUSED" && "bg-gray-400",
                        status === "ARCHIVED" && "bg-red-500"
                      )}
                    />
                    {statusMeta.label}
                  </span>
                  <div className="mx-1 h-6 w-px bg-gray-200" />
                </>
              )}

              {/* Cancel */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onCancel}
                disabled={isSubmitting || isChangingStatus}
                className="text-gray-600 hover:text-gray-900"
              >
                {t("journeys.editor.cancel")}
              </Button>

              {/* Pause - only for ACTIVE */}
              {mode === "edit" && status === "ACTIVE" && onPause && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onPause}
                  disabled={isSubmitting || isChangingStatus}
                >
                  {t("journeys.editor.pauseJourney")}
                </Button>
              )}

              {/* Save */}
              <Button
                type="button"
                size="sm"
                variant={mode === "create" ? "outline" : "default"}
                onClick={onSubmit}
                disabled={isSubmitting || isChangingStatus}
              >
                {isSubmitting ? "Saving..." : mode === "create" ? "Save as Draft" : "Save Changes"}
              </Button>

              {/* Activate - for DRAFT or PAUSED */}
              {(mode === "create" ||
                (mode === "edit" && (status === "DRAFT" || status === "PAUSED"))) &&
                onActivate && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={onActivate}
                    disabled={isSubmitting || isChangingStatus || formState.steps.length === 0}
                    className="gap-1 bg-[#a800b7] hover:bg-[#8a0194]"
                    title={
                      formState.steps.length === 0 ? "Add at least one step to activate" : undefined
                    }
                  >
                    {isChangingStatus ? "Activating..." : "Activate"}
                    <ChevronRightIcon size="sm" />
                  </Button>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Fixed Split Layout */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Left Panel - Journey Builder (3/4) */}
        <div className="w-3/4 overflow-y-auto">
          <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
            <JourneyBuilderCanvas
              builder={builder}
              errors={errors}
              jobPostings={jobPostings}
              isLoadingJobPostings={isLoadingJobPostings}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="w-px bg-gray-200" />

        {/* Right Panel - Copilot (1/4) */}
        <div className="w-1/4">
          <CopilotPanel builder={builder} />
        </div>
      </div>
    </div>
  )
}
