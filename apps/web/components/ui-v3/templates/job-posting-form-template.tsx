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
} from "@/types/job-posting"

import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon } from "../atoms/icons"
import { ApplicationPreview } from "../molecules/application-preview"
import { ConfirmationModal } from "../molecules/confirmation-modal"
import { LayoutSelector } from "../molecules/layout-selector"
import {
  BasicInfoSection,
  CustomFieldsSection,
  DescriptionSection,
  InternalNotesSection,
} from "../organisms/job-posting-form"
import { PreviewWindowContainer } from "../organisms/preview-window-container"
import { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from "../organisms/sidebar"

interface JobPostingFormTemplateProps {
  // Mode
  readonly mode: "create" | "edit"
  readonly jobPostingId?: string

  // Form state
  readonly formState: JobPostingFormState
  readonly customFields: CustomFieldFormState[]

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

  // Form handlers - Custom Fields
  readonly onAddField: (fieldType: CustomFieldType) => void
  readonly onUpdateField: (id: string, updates: Partial<CustomFieldFormState>) => void
  readonly onDeleteField: (id: string) => void
  readonly onReorderFields: (activeId: string, overId: string) => void
  readonly onAddOption: (fieldId: string) => void
  readonly onUpdateOption: (
    fieldId: string,
    optionId: string,
    updates: Partial<CustomFieldOptionFormState>
  ) => void
  readonly onDeleteOption: (fieldId: string, optionId: string) => void
  readonly onReorderOptions: (fieldId: string, activeId: string, overId: string) => void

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
}

// Section divider component
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

export function JobPostingFormTemplate({
  mode,
  jobPostingId,
  formState,
  customFields,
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
  onDeleteField,
  onReorderFields,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onReorderOptions,
  onPreviewLayoutChange,
  onFastTrackChange,
  onSubmit,
  onCancel,
  onPublish,
  isPublishing,
  status,
  onStatusChange,
  isChangingStatus,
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [syncScroll, setSyncScroll] = useState(false)
  const [showCloseConfirmModal, setShowCloseConfirmModal] = useState(false)

  // Refs for sync scroll
  const formScrollRef = useRef<HTMLDivElement>(null)
  const previewScrollRef = useRef<HTMLDivElement>(null)
  const scrollingFromRef = useRef<"form" | "preview" | null>(null)
  const lastSyncedSectionRef = useRef<string | null>(null)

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

    const scrollToSection = (container: HTMLDivElement, sectionId: string) => {
      const section = container.querySelector(`[data-section="${sectionId}"]`)
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    }

    const findCurrentSection = (container: HTMLDivElement): string | null => {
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

    let formScrollTimeout: ReturnType<typeof setTimeout> | null = null
    let previewScrollTimeout: ReturnType<typeof setTimeout> | null = null

    const handleFormScroll = () => {
      if (scrollingFromRef.current === "preview") return

      if (formScrollTimeout) return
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
      if (scrollingFromRef.current === "form") return

      if (previewScrollTimeout) return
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

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH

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

            {/* Header Actions - All statuses */}
            <div className="flex items-center gap-2">
              {/* Status Badge - only for edit mode */}
              {mode === "edit" && status && (
                <>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
                      status === "PUBLISHED" && "bg-green-50 text-green-700",
                      status === "DRAFT" && "bg-yellow-50 text-yellow-700",
                      status === "CLOSED" && "bg-gray-100 text-gray-600"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        status === "PUBLISHED" && "bg-green-500",
                        status === "DRAFT" && "bg-yellow-500",
                        status === "CLOSED" && "bg-gray-400"
                      )}
                    />
                    {t(`jobPostings.status.${status.toLowerCase()}`)}
                  </span>
                  <div className="mx-1 h-6 w-px bg-gray-200" />
                </>
              )}

              {/* Copy Link - always visible, disabled when not PUBLISHED */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (status === "PUBLISHED" && jobPostingId) {
                    const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPostingId}`
                    navigator.clipboard.writeText(publicUrl)
                    notify.success(t("jobPostings.actions.linkCopied"))
                  }
                }}
                disabled={status !== "PUBLISHED"}
                className={cn(
                  "gap-1.5",
                  status === "PUBLISHED"
                    ? "text-gray-600 hover:text-gray-900"
                    : "cursor-not-allowed text-gray-400 opacity-50"
                )}
                title={t("jobPostings.actions.copyLink")}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                  />
                </svg>
                {t("jobPostings.actions.copyLink")}
              </Button>

              {/* Open Link - always visible, disabled when not PUBLISHED */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (status === "PUBLISHED" && jobPostingId) {
                    const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPostingId}`
                    window.open(publicUrl, "_blank")
                  }
                }}
                disabled={status !== "PUBLISHED"}
                className={cn(
                  "gap-1.5",
                  status === "PUBLISHED"
                    ? "text-gray-600 hover:text-gray-900"
                    : "cursor-not-allowed text-gray-400 opacity-50"
                )}
                title={t("jobPostings.actions.openLink")}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
                {t("jobPostings.actions.openLink")}
              </Button>

              {/* Divider */}
              <div className="mx-1 h-6 w-px bg-gray-200" />

              {/* Cancel */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onCancel}
                disabled={isSubmitting || isChangingStatus}
                className="text-gray-600 hover:text-gray-900"
              >
                {t("common.cancel")}
              </Button>

              {/* Close Position - only for PUBLISHED */}
              {mode === "edit" && status === "PUBLISHED" && onStatusChange && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setShowCloseConfirmModal(true)}
                  disabled={isSubmitting || isChangingStatus}
                  className="bg-red-700 text-white hover:bg-red-800"
                >
                  {t("jobPostings.form.closePosition")}
                </Button>
              )}

              {/* Save Draft / Save Changes / Publish Changes */}
              <Button
                type="button"
                size="sm"
                variant={mode === "create" ? "outline" : "default"}
                onClick={onSubmit}
                disabled={isSubmitting || isPublishing || isChangingStatus}
                className={cn(
                  mode === "edit" &&
                    status === "PUBLISHED" &&
                    "gap-1 bg-[#a800b7] hover:bg-[#8a0194]"
                )}
              >
                {isSubmitting
                  ? mode === "create"
                    ? t("jobPostings.savingDraft")
                    : status === "PUBLISHED"
                      ? t("jobPostings.form.publishingChanges")
                      : t("jobPostings.saving")
                  : mode === "create"
                    ? t("jobPostings.saveDraft")
                    : status === "PUBLISHED"
                      ? t("jobPostings.form.publishChanges")
                      : t("common.saveChanges")}
                {mode === "edit" && status === "PUBLISHED" && <ChevronRightIcon size="sm" />}
              </Button>

              {/* Publish - for CREATE mode */}
              {mode === "create" && onPublish && (
                <Button
                  type="button"
                  size="sm"
                  onClick={onPublish}
                  disabled={isSubmitting || isPublishing}
                  className="gap-1 bg-[#a800b7] hover:bg-[#8a0194]"
                >
                  {isPublishing
                    ? t("jobPostings.actions.publishing")
                    : t("jobPostings.actions.publish")}
                  <ChevronRightIcon size="sm" />
                </Button>
              )}

              {/* Publish - only for DRAFT */}
              {mode === "edit" && status === "DRAFT" && onStatusChange && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onStatusChange("PUBLISHED")}
                  disabled={isSubmitting || isChangingStatus}
                  className="gap-1 bg-[#a800b7] hover:bg-[#8a0194]"
                >
                  {isChangingStatus
                    ? t("jobPostings.actions.publishing")
                    : t("jobPostings.actions.publish")}
                  <ChevronRightIcon size="sm" />
                </Button>
              )}

              {/* Republish - only for CLOSED */}
              {mode === "edit" && status === "CLOSED" && onStatusChange && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onStatusChange("PUBLISHED")}
                  disabled={isSubmitting || isChangingStatus}
                >
                  {isChangingStatus
                    ? t("jobPostings.actions.republishing")
                    : t("jobPostings.actions.republish")}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Split Layout */}
      <div ref={resizable.containerRef} className="flex h-[calc(100vh-73px)]">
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
              "min-w-0 overflow-y-auto",
              "transition-[width] duration-150",
              resizable.isDragging && "transition-none select-none"
            )}
          >
            <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
              <Form
                onSubmit={(e) => {
                  e.preventDefault()
                  onSubmit()
                }}
              >
                {/* Unified Form Container */}
                <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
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
                      customFields={customFields}
                      fastTrack={formState.fastTrack}
                      onFixedFieldChange={onFixedFieldChange}
                      onReorderFixedFields={onReorderFixedFields}
                      onAddField={onAddField}
                      onUpdateField={onUpdateField}
                      onDeleteField={onDeleteField}
                      onReorderFields={onReorderFields}
                      onAddOption={onAddOption}
                      onUpdateOption={onUpdateOption}
                      onDeleteOption={onDeleteOption}
                      onReorderOptions={onReorderOptions}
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
                customFields={customFields}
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
        onConfirm={async () => {
          if (onStatusChange) {
            await onStatusChange("CLOSED")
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
    </div>
  )
}
