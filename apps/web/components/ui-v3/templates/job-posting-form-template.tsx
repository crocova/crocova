"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"

import type { CreateJobPostingLocationDto, CustomFieldType, JobPostingStatus } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useResizablePanel } from "@/hooks/useResizablePanel"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CustomFieldFormState,
  CustomFieldOptionFormState,
  JobPostingFormErrors,
  JobPostingFormState,
  PreviewLayout,
  QuestionGroupReferenceFormState,
  SortableFormItem,
} from "@/types/job-posting"

import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { Form } from "../atoms/form"
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon } from "../atoms/icons"
import { ApplicationPreview } from "../molecules/application-preview"
import { ConfirmationModal } from "../molecules/confirmation-modal"
import { JobQuestionGroupPickerModal } from "../molecules/job-question-group-picker-modal"
import { LayoutSelector } from "../molecules/layout-selector"
import {
  EditorHeader,
  getStatusConfig,
  JOB_POSTING_STATUS_CONFIG,
  type VersionHistoryConfig,
} from "../organisms/editor-header"
import {
  BasicInfoSection,
  CustomFieldsSection,
  DescriptionSection,
  InternalNotesSection,
} from "../organisms/job-posting-form"
import { PreviewWindowContainer } from "../organisms/preview-window-container"

interface JobPostingFormTemplateProps {
  // Mode
  readonly mode: "create" | "edit"
  readonly jobPostingId?: string

  // Form state
  readonly formState: JobPostingFormState
  readonly sortableItems: SortableFormItem[]

  // Form errors
  readonly errors: JobPostingFormErrors

  // Loading states
  readonly isSubmitting: boolean

  // Form handlers - Basic Info
  readonly onTitleChange: (title: string) => void
  readonly onDepartmentChange: (departmentId: string | null, departmentName?: string) => void
  readonly onLocationsChange: (locations: CreateJobPostingLocationDto[]) => void

  // Form handlers - Description
  readonly onDescriptionChange: (description: string) => void

  // Form handlers - Internal Notes
  readonly onInternalNotesChange: (notes: string) => void

  // Form handlers - Fixed Fields
  readonly onFixedFieldChange: (
    field: "name" | "email" | "cv" | "phone",
    updates: { enabled?: boolean; required?: boolean }
  ) => void
  readonly onReorderFixedFields: (activeId: string, overId: string) => void

  // Form handlers - Fast Track
  readonly onFastTrackChange: (enabled: boolean) => void

  // Form handlers - Sortable Items (unified custom fields + references)
  readonly onAddField: (fieldType: CustomFieldType) => void
  readonly onUpdateField: (id: string, updates: Partial<CustomFieldFormState>) => void
  readonly onDeleteItem: (id: string) => void
  readonly onReorderItems: (activeId: string, overId: string) => void
  readonly onAddOption: (fieldId: string) => void
  readonly onUpdateOption: (
    fieldId: string,
    optionId: string,
    updates: Partial<CustomFieldOptionFormState>
  ) => void
  readonly onDeleteOption: (fieldId: string, optionId: string) => void
  readonly onReorderOptions: (fieldId: string, activeId: string, overId: string) => void

  // Form handlers - Question Group References (import only)
  readonly onImportReferences?: (references: QuestionGroupReferenceFormState[]) => void

  // Form handlers - Preview Layout
  readonly onPreviewLayoutChange: (layout: PreviewLayout) => void

  // Actions
  readonly onSubmit: () => void
  readonly onCancel: () => void
  readonly onPublish?: () => void
  readonly isPublishing?: boolean

  // Status management (edit mode only)
  readonly status?: JobPostingStatus
  readonly onStatusChange?: (status: JobPostingStatus) => void
  readonly isChangingStatus?: boolean

  // Dirty state (edit mode only - whether form has unsaved changes)
  readonly isDirty?: boolean

  // Version history (edit mode only)
  readonly versionHistoryConfig?: VersionHistoryConfig
}

// Section divider component
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

/**
 * Find the current visible section in a scrollable container.
 * Returns the data-section attribute of the section closest to the top.
 */
function findCurrentSection(container: HTMLDivElement): string | null {
  const sections = container.querySelectorAll("[data-section]")
  const containerRect = container.getBoundingClientRect()

  let currentSection: string | null = null
  let minDistance = Infinity

  sections.forEach((section) => {
    const rect = section.getBoundingClientRect()
    const relativeTop = rect.top - containerRect.top

    // Find section closest to top of container (allowing some tolerance)
    if (relativeTop <= 50 && relativeTop > -rect.height + 50) {
      const distance = Math.abs(relativeTop)
      if (distance < minDistance) {
        minDistance = distance
        currentSection = section.getAttribute("data-section")
      }
    }
  })

  return currentSection
}

/**
 * Scroll to a specific section within a container.
 */
function scrollToSection(container: HTMLDivElement, sectionId: string): void {
  const section = container.querySelector(`[data-section="${sectionId}"]`)
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

// Mode-status combination type for action configuration
type JobPostingModeStatus = "create" | "edit-published" | "edit-draft" | "edit-closed"

/**
 * Get the mode-status key for action configuration lookup.
 */
function getJobPostingModeStatusKey(
  mode: "create" | "edit",
  status?: string
): JobPostingModeStatus {
  if (mode === "create") return "create"
  if (status === "PUBLISHED") return "edit-published"
  if (status === "CLOSED") return "edit-closed"
  return "edit-draft"
}

// Static label keys for save actions by mode-status
const JP_SAVE_LABELS: Record<JobPostingModeStatus, { labelKey: string; loadingLabelKey: string }> =
  {
    create: { labelKey: "jobPostings.saveDraft", loadingLabelKey: "jobPostings.savingDraft" },
    "edit-published": {
      labelKey: "jobPostings.form.publishChanges",
      loadingLabelKey: "jobPostings.form.publishingChanges",
    },
    "edit-draft": { labelKey: "common.saveChanges", loadingLabelKey: "jobPostings.saving" },
    "edit-closed": { labelKey: "common.saveChanges", loadingLabelKey: "jobPostings.saving" },
  }

// Static styling for save actions by mode-status
const JP_SAVE_STYLES: Record<
  JobPostingModeStatus,
  { variant?: "outline" | "default"; className?: string; showChevron?: boolean }
> = {
  create: { variant: "outline" },
  "edit-published": { className: "bg-[#a800b7] hover:bg-[#8a0194]", showChevron: true },
  "edit-draft": { variant: "default", showChevron: true },
  "edit-closed": { variant: "default", showChevron: true },
}

interface JPPrimaryActionParams {
  modeStatus: JobPostingModeStatus
  onPublish?: () => void
  onStatusChange?: (status: JobPostingStatus) => void
  isSubmitting: boolean
  isPublishing?: boolean
  isChangingStatus?: boolean
  t: (key: string) => string
}

/**
 * Build primary action configuration based on mode-status.
 * Extracted to reduce component complexity.
 */
function buildJPPrimaryAction({
  modeStatus,
  onPublish,
  onStatusChange,
  isSubmitting,
  isPublishing,
  isChangingStatus,
  t,
}: JPPrimaryActionParams) {
  if (modeStatus === "create" && onPublish) {
    return {
      label: t("jobPostings.actions.publish"),
      loadingLabel: t("jobPostings.actions.publishing"),
      onClick: onPublish,
      disabled: isSubmitting || isPublishing,
      isLoading: isPublishing,
      className: "bg-[#a800b7] hover:bg-[#8a0194]",
      showChevron: true,
    }
  }
  if (modeStatus === "edit-draft" && onStatusChange) {
    return {
      label: t("jobPostings.actions.publish"),
      loadingLabel: t("jobPostings.actions.publishing"),
      onClick: () => onStatusChange("PUBLISHED"),
      disabled: isSubmitting || isChangingStatus,
      isLoading: isChangingStatus,
      className: "bg-[#a800b7] hover:bg-[#8a0194]",
      showChevron: true,
    }
  }
  if (modeStatus === "edit-closed" && onStatusChange) {
    return {
      label: t("jobPostings.actions.republish"),
      loadingLabel: t("jobPostings.actions.republishing"),
      onClick: () => onStatusChange("PUBLISHED"),
      disabled: isSubmitting || isChangingStatus,
      isLoading: isChangingStatus,
      variant: "outline" as const,
    }
  }
  return undefined
}

// eslint-disable-next-line sonarjs/cognitive-complexity -- Complex form template with resizable panels, preview window, scroll sync, and multi-section form
export function JobPostingFormTemplate({
  mode,
  jobPostingId,
  formState,
  sortableItems,
  errors,
  isSubmitting,
  onTitleChange,
  onDepartmentChange,
  onLocationsChange,
  onDescriptionChange,
  onInternalNotesChange,
  onFixedFieldChange,
  onReorderFixedFields,
  onAddField,
  onUpdateField,
  onDeleteItem,
  onReorderItems,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onReorderOptions,
  onImportReferences,
  onPreviewLayoutChange,
  onFastTrackChange,
  onSubmit,
  onCancel,
  onPublish,
  isPublishing,
  status,
  onStatusChange,
  isChangingStatus,
  isDirty,
  versionHistoryConfig,
}: JobPostingFormTemplateProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string
  const notify = useNotification()

  // Check if using classic layout (sync scroll only works with classic)
  const isClassicLayout = formState.previewLayout !== "modern"

  // Resizable panel hook - handles drag, snap, collapse, and localStorage
  const resizable = useResizablePanel({
    storageKey: "job-posting-form-preview-width",
    defaultWidth: 67,
  })

  // Window state hook - handles window states and animations
  const previewWindow = usePreviewWindow()

  // Additional state
  const [syncScroll, setSyncScroll] = useState(false)
  const [showCloseConfirmModal, setShowCloseConfirmModal] = useState(false)
  const [isQuestionPickerOpen, setIsQuestionPickerOpen] = useState(false)

  // Refs for sync scroll
  const formScrollRef = useRef<HTMLDivElement>(null)
  const previewScrollRef = useRef<HTMLDivElement>(null)
  const scrollingFromRef = useRef<"form" | "preview" | null>(null)
  const lastSyncedSectionRef = useRef<string | null>(null)

  // Load sync scroll preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("job-posting-form-sync-scroll")
    if (saved) {
      try {
        setSyncScroll(JSON.parse(saved))
      } catch {
        // Ignore malformed localStorage data
      }
    }
  }, [])

  // Toggle sync scroll
  const toggleSyncScroll = useCallback(() => {
    setSyncScroll((prev) => {
      const newValue = !prev
      localStorage.setItem("job-posting-form-sync-scroll", JSON.stringify(newValue))
      return newValue
    })
  }, [])

  // Scroll sync logic using scroll event handler (only for classic layout)
  useEffect(() => {
    if (!syncScroll || resizable.collapsedPanel !== "none" || !isClassicLayout) return

    const formContainer = formScrollRef.current
    const previewContainer = previewScrollRef.current
    if (!formContainer || !previewContainer) return

    let formScrollTimeout: ReturnType<typeof setTimeout> | null = null
    let previewScrollTimeout: ReturnType<typeof setTimeout> | null = null

    const handleFormScroll = () => {
      if (scrollingFromRef.current === "preview" || formScrollTimeout) return

      formScrollTimeout = setTimeout(() => {
        formScrollTimeout = null
        const currentSection = findCurrentSection(formContainer)
        if (currentSection && currentSection !== lastSyncedSectionRef.current) {
          lastSyncedSectionRef.current = currentSection
          scrollingFromRef.current = "form"
          scrollToSection(previewContainer, currentSection)
          setTimeout(() => {
            scrollingFromRef.current = null
          }, 800)
        }
      }, 100)
    }

    const handlePreviewScroll = () => {
      if (scrollingFromRef.current === "form" || previewScrollTimeout) return

      previewScrollTimeout = setTimeout(() => {
        previewScrollTimeout = null
        const currentSection = findCurrentSection(previewContainer)
        if (currentSection && currentSection !== lastSyncedSectionRef.current) {
          lastSyncedSectionRef.current = currentSection
          scrollingFromRef.current = "preview"
          scrollToSection(formContainer, currentSection)
          setTimeout(() => {
            scrollingFromRef.current = null
          }, 800)
        }
      }, 100)
    }

    formContainer.addEventListener("scroll", handleFormScroll)
    previewContainer.addEventListener("scroll", handlePreviewScroll)

    return () => {
      formContainer.removeEventListener("scroll", handleFormScroll)
      previewContainer.removeEventListener("scroll", handlePreviewScroll)
      if (formScrollTimeout) clearTimeout(formScrollTimeout)
      if (previewScrollTimeout) clearTimeout(previewScrollTimeout)
    }
  }, [syncScroll, resizable.collapsedPanel, isClassicLayout])

  const title = mode === "create" ? t("jobPostings.createNew") : t("jobPostings.edit")
  const subtitle =
    mode === "create" ? t("jobPostings.form.createSubtitle") : t("jobPostings.form.editSubtitle")

  // Build status config for EditorHeader
  const statusConfig =
    mode === "edit" && status
      ? getStatusConfig(
          status,
          JOB_POSTING_STATUS_CONFIG,
          t(`jobPostings.status.${status.toLowerCase()}`)
        )
      : undefined

  // Build action configurations
  const handleCopyLink = () => {
    if (status === "PUBLISHED" && jobPostingId) {
      const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPostingId}`
      navigator.clipboard.writeText(publicUrl)
      notify.success(t("jobPostings.actions.linkCopied"))
    }
  }

  const handleOpenLink = () => {
    if (status === "PUBLISHED" && jobPostingId) {
      const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPostingId}`
      window.open(publicUrl, "_blank")
    }
  }

  // Determine mode-status key for action configuration
  const modeStatus = getJobPostingModeStatusKey(mode, status)
  const isActionDisabled = isSubmitting || isPublishing || isChangingStatus

  // Build save action from config lookup
  const saveLabels = JP_SAVE_LABELS[modeStatus]
  const saveStyles = JP_SAVE_STYLES[modeStatus]

  // Determine if save should be disabled (no changes in edit mode)
  const isSaveDisabled = isActionDisabled || (mode === "edit" && isDirty === false)

  const saveActionConfig = {
    label: mode === "edit" && isDirty === false ? t("common.saved") : t(saveLabels.labelKey),
    loadingLabel: t(saveLabels.loadingLabelKey),
    onClick: onSubmit,
    disabled: isSaveDisabled,
    isLoading: isSubmitting,
    ...saveStyles,
  }

  // Build primary action using extracted helper
  const primaryActionConfig = buildJPPrimaryAction({
    modeStatus,
    onPublish,
    onStatusChange,
    isSubmitting,
    isPublishing,
    isChangingStatus,
    t,
  })

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <EditorHeader
        title={title}
        subtitle={subtitle}
        onBack={onCancel}
        status={
          mode === "edit" && status && statusConfig
            ? { value: status, config: statusConfig }
            : undefined
        }
        copyLinkAction={{
          label: t("jobPostings.actions.copyLink"),
          onClick: handleCopyLink,
          disabled: status !== "PUBLISHED",
          title: t("jobPostings.actions.copyLink"),
        }}
        openLinkAction={{
          label: t("jobPostings.actions.openLink"),
          onClick: handleOpenLink,
          disabled: status !== "PUBLISHED",
          title: t("jobPostings.actions.openLink"),
        }}
        cancelAction={{
          label: t("common.cancel"),
          onClick: onCancel,
          disabled: isSubmitting || isChangingStatus,
          variant: "ghost",
          className: "text-gray-600 hover:text-gray-900",
        }}
        dangerAction={
          mode === "edit" && status === "PUBLISHED" && onStatusChange
            ? {
                label: t("jobPostings.form.closePosition"),
                onClick: () => setShowCloseConfirmModal(true),
                disabled: isSubmitting || isChangingStatus,
                className: "bg-red-700 text-white hover:bg-red-800",
              }
            : undefined
        }
        saveAction={saveActionConfig}
        primaryAction={primaryActionConfig}
        versionHistoryConfig={versionHistoryConfig}
      />

      {/* Main Content - Split Layout */}
      <div ref={resizable.containerRef} className="flex flex-1 overflow-hidden">
        {/* Form Panel - Collapsed rail */}
        {resizable.collapsedPanel === "form" ? (
          <div className="flex w-14 flex-col items-center border-r border-gray-200 bg-gray-100/80 pt-6">
            <Button
              variant="ghost"
              onClick={() => resizable.expandPanel("form")}
              className={cn(
                "h-auto rounded-sm border border-gray-200 bg-white p-2.5 shadow-sm",
                "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
                "group transition-all duration-150"
              )}
              title={t("jobPostings.form.showForm")}
            >
              <ChevronRightIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("jobPostings.form.formPanelTitle")}
            </span>
          </div>
        ) : (
          /* Form Panel - Full */
          <div
            ref={formScrollRef}
            style={
              resizable.collapsedPanel === "preview"
                ? { width: "100%" }
                : { width: `${100 - resizable.previewWidth}%` }
            }
            className={cn(
              "isolate min-h-0 min-w-0 overflow-y-auto",
              "transition-[width] duration-150",
              resizable.isDragging && "transition-none select-none"
            )}
          >
            <div className="mx-auto max-w-3xl px-4 py-4">
              <Form
                onSubmit={(e) => {
                  e.preventDefault()
                  onSubmit()
                }}
              >
                {/* Unified Form Container */}
                <div className="rounded-sm border border-gray-200 bg-white shadow-sm">
                  {/* Basic Info Section */}
                  <div data-section="basic-info">
                    <BasicInfoSection
                      title={formState.title}
                      departmentId={formState.departmentId}
                      locations={formState.locations}
                      onTitleChange={onTitleChange}
                      onDepartmentChange={onDepartmentChange}
                      onLocationsChange={onLocationsChange}
                      errors={{
                        title: errors.title,
                        department: errors.department,
                        locations: errors.locations,
                      }}
                    />
                  </div>

                  <SectionDivider />

                  {/* Description Section */}
                  <div data-section="description">
                    <DescriptionSection
                      description={formState.description}
                      onDescriptionChange={onDescriptionChange}
                      errors={{ description: errors.description }}
                    />
                  </div>

                  <SectionDivider />

                  {/* Internal Notes Section */}
                  <InternalNotesSection
                    internalNotes={formState.internalNotes}
                    onInternalNotesChange={onInternalNotesChange}
                  />

                  <SectionDivider />

                  {/* AI Fast Review Section */}
                  <div data-section="fast-track" className="px-6 py-5">
                    <div className="group flex items-start gap-3">
                      <Checkbox
                        checked={formState.fastTrack}
                        onCheckedChange={onFastTrackChange}
                        className="mt-0.5"
                      />
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => onFastTrackChange(!formState.fastTrack)}
                      >
                        <div className="flex items-center gap-2">
                          <ClockIcon size="sm" className="text-purple-500" />
                          <span className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
                            {t("jobPostings.form.fastTrack")}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-gray-500">
                          {t("jobPostings.form.fastTrackHelper")}
                        </p>
                        {formState.fastTrack && (
                          <p className="mt-1.5 flex items-center gap-1 text-xs text-purple-600">
                            <svg
                              className="h-3 w-3"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {t("jobPostings.form.fastTrackPhoneRequired")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <SectionDivider />

                  {/* Custom Fields Section */}
                  <div data-section="custom-fields">
                    <CustomFieldsSection
                      fixedFields={formState.fixedFields}
                      fixedFieldsOrder={formState.fixedFieldsOrder}
                      sortableItems={sortableItems}
                      fastTrack={formState.fastTrack}
                      onFixedFieldChange={onFixedFieldChange}
                      onReorderFixedFields={onReorderFixedFields}
                      onAddField={onAddField}
                      onUpdateField={onUpdateField}
                      onDeleteItem={onDeleteItem}
                      onReorderItems={onReorderItems}
                      onAddOption={onAddOption}
                      onUpdateOption={onUpdateOption}
                      onDeleteOption={onDeleteOption}
                      onReorderOptions={onReorderOptions}
                      onOpenQuestionPicker={
                        onImportReferences ? () => setIsQuestionPickerOpen(true) : undefined
                      }
                      errors={errors.customFields}
                    />
                  </div>

                  <SectionDivider />

                  {/* Appearance Section */}
                  <div className="px-6 py-5">
                    <LayoutSelector
                      value={formState.previewLayout}
                      onChange={onPreviewLayoutChange}
                    />
                  </div>
                </div>
              </Form>
            </div>
          </div>
        )}

        {/* Drag Handle (shown when neither panel is collapsed) */}
        {resizable.collapsedPanel === "none" && (
          <div className="relative z-[5] flex">
            {/* Drag area - matte black, purple glow when in snap zone */}
            <div
              onMouseDown={resizable.handleMouseDown}
              className={cn(
                "relative h-full w-1 cursor-col-resize bg-gray-800 transition-all duration-150",
                "hover:bg-gray-700",
                resizable.isDragging && !resizable.isInSnapZone && "bg-gray-900",
                resizable.isInSnapZone && "bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.6)]"
              )}
            >
              {/* Three-dot indicator - top quarter */}
              <div
                className={cn(
                  "pointer-events-none absolute top-1/4 left-1/2 flex -translate-x-1/2 flex-col gap-1 transition-colors duration-150"
                )}
              >
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    resizable.isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    resizable.isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    resizable.isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
              </div>

              {/* Three-dot indicator - bottom */}
              <div
                className={cn(
                  "pointer-events-none absolute top-3/4 left-1/2 flex -translate-x-1/2 flex-col gap-1 transition-colors duration-150"
                )}
              >
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    resizable.isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    resizable.isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    resizable.isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
              </div>
            </div>

            {/* Arrow indicator button - click to snap right */}
            <Button
              variant="ghost"
              onClick={resizable.snapToRight}
              className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
                "flex h-6 w-6 items-center justify-center rounded-full p-0",
                "border border-gray-300 bg-white shadow-sm",
                "text-gray-500 hover:bg-gray-50 hover:text-gray-700",
                "cursor-pointer transition-all duration-150",
                resizable.isDragging &&
                  !resizable.isInSnapZone &&
                  "border-gray-400 bg-gray-100 text-gray-700",
                resizable.isInSnapZone &&
                  "border-purple-400 bg-purple-50 text-purple-600 shadow-[0_0_8px_rgba(168,85,247,0.4)]"
              )}
              title={t("jobPostings.form.resizePanel")}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                />
              </svg>
            </Button>

            {/* Sync scroll toggle button (only for classic layout) */}
            {isClassicLayout && (
              <Button
                variant="ghost"
                onClick={toggleSyncScroll}
                className={cn(
                  "absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[28px]",
                  "flex h-5 w-5 items-center justify-center rounded-full p-0",
                  "border shadow-sm transition-all duration-150",
                  syncScroll
                    ? "border-purple-300 bg-purple-100 text-purple-600"
                    : "border-gray-300 bg-white text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                )}
                title={
                  syncScroll
                    ? t("jobPostings.form.disableSyncScroll")
                    : t("jobPostings.form.enableSyncScroll")
                }
              >
                <svg
                  className="h-3 w-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              </Button>
            )}
          </div>
        )}

        {/* Preview Panel - Collapsed rail */}
        {resizable.collapsedPanel === "preview" ? (
          <div className="flex w-14 flex-col items-center border-l border-gray-200 bg-gray-100/80 pt-6">
            <Button
              variant="ghost"
              onClick={() => resizable.expandPanel("preview")}
              className={cn(
                "h-auto rounded-sm border border-gray-200 bg-white p-2.5 shadow-sm",
                "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
                "group transition-all duration-150"
              )}
              title={t("jobPostings.preview.showPreview")}
            >
              <ChevronLeftIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 rotate-180 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("jobPostings.preview.title")}
            </span>
          </div>
        ) : (
          /* Preview Panel - Conditionally styled based on layout */
          <div
            className={cn(
              "relative h-full overflow-hidden",
              resizable.collapsedPanel === "form"
                ? "flex flex-1"
                : cn(
                    "flex min-w-0",
                    "transition-[width] duration-150",
                    resizable.isDragging && "transition-none select-none"
                  )
            )}
            style={
              resizable.collapsedPanel === "form"
                ? undefined
                : { width: `${resizable.previewWidth}%` }
            }
          >
            <PreviewWindowContainer
              windowState={previewWindow.previewWindowState}
              animationState={previewWindow.animationState}
              onClose={previewWindow.handleWindowClose}
              onMinimize={previewWindow.handleWindowMinimize}
              onMaximize={previewWindow.handleWindowMaximize}
              onRestore={previewWindow.handleWindowRestore}
              title={formState.title || t("jobPostings.preview.title")}
              url={t("jobPostings.preview.url")}
              backgroundGradientId={
                resizable.collapsedPanel === "form"
                  ? "job-posting-sky-full"
                  : "job-posting-sky-resize"
              }
              reopenLabel={t("jobPostings.preview.openPreview")}
              windowRef={previewWindow.windowRef}
              className="flex-1"
            >
              <ApplicationPreview
                formState={formState}
                sortableItems={sortableItems}
                className="h-full"
                scrollRef={previewScrollRef}
              />
            </PreviewWindowContainer>
          </div>
        )}
      </div>

      {/* Close Position Confirmation Modal */}
      <ConfirmationModal
        isOpen={showCloseConfirmModal}
        onClose={() => setShowCloseConfirmModal(false)}
        onConfirm={() => {
          if (onStatusChange) {
            onStatusChange("CLOSED")
            setShowCloseConfirmModal(false)
          }
        }}
        title={t("jobPostings.form.closePositionConfirmTitle")}
        message={t("jobPostings.form.closePositionConfirmMessage")}
        confirmLabel={t("jobPostings.form.closePosition")}
        cancelLabel={t("common.cancel")}
        variant="danger"
        isLoading={isChangingStatus}
      />

      {/* Question Group Picker Modal */}
      {onImportReferences && (
        <JobQuestionGroupPickerModal
          isOpen={isQuestionPickerOpen}
          onClose={() => setIsQuestionPickerOpen(false)}
          onImportReferences={onImportReferences}
          currentMaxOrder={
            sortableItems.length > 0 ? Math.max(...sortableItems.map((item) => item.order)) + 1 : 0
          }
        />
      )}
    </div>
  )
}
