"use client"

import { useState } from "react"

import type { JobPostingSummaryDto } from "@crocova/types"

import type { JourneyBuilderReturn } from "@/hooks/use-journey-builder"
import { useNotification } from "@/hooks/use-notification"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JourneyFormErrors } from "@/types/journey"
import { JOURNEY_STATUS_META, validateJourneyForActivation } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronRightIcon, EditIcon, HelpCircleIcon, JourneyIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { CardContainer } from "../molecules/card-container"
import {
  HorizontalPipelineBar,
  TRIGGER_ID,
} from "../organisms/journey-builder/horizontal-pipeline-bar"
import { JourneyHelpModal } from "../organisms/journey-builder/journey-help-modal"
import { StepConfigurationPanel } from "../organisms/journey-builder/step-configuration-panel"

interface JourneyEditorTemplateProps {
  // Mode
  readonly mode: "create" | "edit"
  readonly journeyId?: string

  // Journey builder hook return
  readonly builder: JourneyBuilderReturn

  // Form errors
  readonly errors: JourneyFormErrors

  // Job postings for trigger configuration
  readonly jobPostings: JobPostingSummaryDto[]
  readonly isLoadingJobPostings: boolean

  // Loading states
  readonly isSubmitting: boolean

  // Actions
  readonly onSubmit: () => void
  readonly onCancel: () => void
  readonly onActivate?: () => void
  readonly onPause?: () => void
  readonly isChangingStatus?: boolean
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
  const notify = useNotification()
  const { formState } = builder

  // Selected stage state (null = nothing selected, TRIGGER_ID = trigger, step.id = step)
  const [selectedStageId, setSelectedStageId] = useState<string | null>(TRIGGER_ID)

  // Validate journey for activation
  const validation = validateJourneyForActivation(formState)
  const nonEndSteps = formState.steps.filter((s) => s.type !== "END")
  const canActivate =
    nonEndSteps.length > 0 && validation.isValid && !isSubmitting && !isChangingStatus

  // Handle activate button click - show warnings if not ready
  const handleActivateClick = () => {
    if (canActivate) {
      onActivate?.()
    } else if (nonEndSteps.length === 0) {
      notify.warning(t("journeys.validation.addAtLeastOneStep"))
    } else if (!validation.hasEndStep) {
      notify.warning(t("journeys.validation.noEndStep"))
    } else if (validation.hasIncompleteNotifications) {
      notify.warning(t("journeys.validation.incompleteNotifications"))
    } else if (validation.hasDuplicateNotifications) {
      notify.warning(t("journeys.validation.duplicateNotifications"))
    } else {
      notify.warning(t("journeys.validation.cannotActivate"))
    }
  }

  // Editable name state
  const [isEditingName, setIsEditingName] = useState(false)

  // Help modal state
  const [showHelpModal, setShowHelpModal] = useState(false)

  const status = formState.status
  const statusMeta = JOURNEY_STATUS_META[status]

  // Compute display name using builder's method
  const displayName = builder.getEffectiveName(jobPostings) || t("journeys.builder.newJourney")

  // Helper to ensure name is set (used at key interaction points)
  const ensureNameIsSet = () => {
    const effectiveName = builder.getEffectiveName(jobPostings)
    if (!formState.name && effectiveName) {
      builder.setNameIfEmpty(effectiveName)
    }
  }

  // Handle closing the configuration panel
  const handleCloseConfigPanel = () => {
    setSelectedStageId(null)
  }

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      {/* STICKY HEADER - Generic title */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left: Generic title + subtitle + status */}
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <Heading level={1} size="lg" className="text-gray-900">
                  {mode === "create" ? t("journeys.createNew") : t("journeys.edit")}
                </Heading>
                {/* Status Badge */}
                {mode === "edit" && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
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
                )}
              </div>
              <p className="mt-0.5 text-sm text-gray-500">{t("journeys.editor.subtitle")}</p>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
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
              {isSubmitting
                ? t("common.saving")
                : mode === "create"
                  ? t("journeys.editor.saveAsDraft")
                  : t("journeys.editor.saveChanges")}
            </Button>

            {/* Activate - for DRAFT or PAUSED */}
            {(mode === "create" ||
              (mode === "edit" && (status === "DRAFT" || status === "PAUSED"))) &&
              onActivate && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleActivateClick}
                  className="gap-1 bg-[#a800b7] hover:bg-[#8a0194]"
                >
                  {isChangingStatus
                    ? t("journeys.editor.activating")
                    : t("journeys.editor.activate")}
                  <ChevronRightIcon size="sm" />
                </Button>
              )}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT - Two cards */}
      <div className="h-[calc(100vh-73px)] space-y-6 overflow-auto p-6">
        {/* CARD 1: Journey Overview - Name + Pipeline */}
        <CardContainer padding="none" shadow="sm" border>
          {/* Editable Name Section */}
          <div className="border-b border-gray-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                <JourneyIcon size="md" className="text-[#a800b7]" />
              </div>
              {isEditingName ? (
                <Input
                  value={formState.name || displayName}
                  onChange={(e) => builder.setName(e.target.value)}
                  className="max-w-md flex-1 text-lg font-semibold"
                  placeholder={t("journeys.builder.namePlaceholder")}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") setIsEditingName(false)
                  }}
                  onBlur={() => setIsEditingName(false)}
                  error={!!errors.name}
                />
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    ensureNameIsSet()
                    setIsEditingName(true)
                  }}
                  className="group flex h-auto flex-1 items-center justify-start gap-2 rounded-lg px-2 py-1 hover:bg-gray-50"
                >
                  <Heading level={2} size="md" className="text-gray-900">
                    {displayName}
                  </Heading>
                  <EditIcon size="sm" className="text-gray-400" />
                </Button>
              )}
              {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}

              {/* Help button - pushed to the right */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowHelpModal(true)}
                className="ml-auto gap-1.5 text-gray-400 hover:text-gray-600"
              >
                <HelpCircleIcon size="sm" />
                <span>{t("common.help")}</span>
              </Button>
            </div>
          </div>

          {/* Pipeline Section */}
          <div className="bg-gradient-to-r from-gray-50/80 to-white">
            <HorizontalPipelineBar
              builder={builder}
              selectedStageId={selectedStageId}
              onSelectStage={setSelectedStageId}
              errors={errors}
            />
          </div>
        </CardContainer>

        {/* CARD 2: Step Configuration */}
        <CardContainer padding="none" shadow="sm" border className="flex-1">
          <StepConfigurationPanel
            builder={builder}
            selectedStageId={selectedStageId}
            jobPostings={jobPostings}
            isLoadingJobPostings={isLoadingJobPostings}
            errors={errors}
            onClose={handleCloseConfigPanel}
          />
        </CardContainer>
      </div>

      {/* Help Modal */}
      <JourneyHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}
