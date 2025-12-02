"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { CustomFieldType } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CustomFieldFormState,
  CustomFieldOptionFormState,
  JourneyFormErrors,
  JourneyFormState,
  PreviewLayout,
} from "@/types/journey"

import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon } from "../atoms/icons"
import { ApplicationPreview } from "../molecules/application-preview"
import { BrowserFrame, type PreviewWindowState } from "../molecules/browser-frame"
import { LayoutSelector } from "../molecules/layout-selector"
import {
  BasicInfoSection,
  CustomFieldsSection,
  DescriptionSection,
  InternalNotesSection,
} from "../organisms/journey-form"
import { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from "../organisms/sidebar"

interface JourneyFormTemplateProps {
  // Mode
  mode: "create" | "edit"
  journeyId?: string

  // Form state
  formState: JourneyFormState
  customFields: CustomFieldFormState[]

  // Form errors
  errors: JourneyFormErrors

  // Loading states
  isSubmitting: boolean

  // Form handlers - Basic Info
  onTitleChange: (title: string) => void
  onDepartmentChange: (department: string) => void
  onLocationChange: (location: string) => void

  // Form handlers - Description
  onDescriptionChange: (description: string) => void

  // Form handlers - Internal Notes
  onInternalNotesChange: (notes: string) => void

  // Form handlers - Fixed Fields
  onFixedFieldChange: (
    field: "name" | "email" | "cv" | "phone",
    updates: { enabled?: boolean; required?: boolean }
  ) => void
  onReorderFixedFields: (activeId: string, overId: string) => void

  // Form handlers - Fast Track
  onFastTrackChange: (enabled: boolean) => void

  // Form handlers - Custom Fields
  onAddField: (fieldType: CustomFieldType) => void
  onUpdateField: (id: string, updates: Partial<CustomFieldFormState>) => void
  onDeleteField: (id: string) => void
  onReorderFields: (activeId: string, overId: string) => void
  onAddOption: (fieldId: string) => void
  onUpdateOption: (
    fieldId: string,
    optionId: string,
    updates: Partial<CustomFieldOptionFormState>
  ) => void
  onDeleteOption: (fieldId: string, optionId: string) => void
  onReorderOptions: (fieldId: string, activeId: string, overId: string) => void

  // Form handlers - Preview Layout
  onPreviewLayoutChange: (layout: PreviewLayout) => void

  // Actions
  onSubmit: () => void
  onCancel: () => void
}

// Resizable panel constants
const STORAGE_KEY = "journey-form-preview-width"
const DEFAULT_WIDTH = 45 // percentage
const MIN_PREVIEW_WIDTH = 25 // preview collapse threshold
const MAX_PREVIEW_WIDTH = 75 // form collapse threshold (100 - 25 = 75)
const SNAP_ZONE = 8 // percentage - size of snap zone before collapse
const SNAP_THRESHOLD_LOW = MIN_PREVIEW_WIDTH + SNAP_ZONE // 33% - snap point before preview collapse
const SNAP_THRESHOLD_HIGH = MAX_PREVIEW_WIDTH - SNAP_ZONE // 67% - snap point before form collapse

// Section divider component
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

// Preview dock component for minimized windows
interface PreviewDockProps {
  isVisible: boolean
  onRestore: () => void
  title: string
}

function PreviewDock({ isVisible, onRestore, title }: PreviewDockProps) {
  if (!isVisible) return null

  return (
    <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
      <div className="flex items-end gap-2 rounded-2xl border border-white/30 bg-white/20 p-2 shadow-xl backdrop-blur-xl">
        <Button
          type="button"
          variant="ghost"
          onClick={onRestore}
          className="group relative h-auto min-h-0 rounded-none p-0 transition-transform hover:scale-105 hover:bg-transparent active:bg-transparent"
        >
          {/* Mini preview thumbnail */}
          <div className="flex h-12 w-16 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
            {/* Mini title bar */}
            <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5">
              <div className="h-1 w-1 rounded-full bg-[#FF5F57]" />
              <div className="h-1 w-1 rounded-full bg-[#FFBD2E]" />
              <div className="h-1 w-1 rounded-full bg-[#28CA41]" />
            </div>
            {/* Mini content */}
            <div className="flex flex-1 flex-col items-center justify-center gap-0.5 p-1">
              <div className="h-1 w-4 rounded-sm bg-gray-300" />
              <div className="h-0.5 w-6 rounded-sm bg-gray-200" />
              <div className="h-0.5 w-5 rounded-sm bg-gray-200" />
            </div>
          </div>

          {/* Bounce indicator dot */}
          <div className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white/60" />

          {/* Tooltip on hover */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-gray-900/80 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            {title}
          </div>
        </Button>
      </div>
    </div>
  )
}

export function JourneyFormTemplate({
  mode,
  journeyId: _journeyId,
  formState,
  customFields,
  errors,
  isSubmitting,
  onTitleChange,
  onDepartmentChange,
  onLocationChange,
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
}: JourneyFormTemplateProps) {
  const t = useTranslations()

  // Check if using classic layout (sync scroll only works with classic)
  const isClassicLayout = formState.previewLayout !== "modern"

  // Resizable preview panel state
  const [previewWidth, setPreviewWidth] = useState(DEFAULT_WIDTH)
  const [collapsedPanel, setCollapsedPanel] = useState<"none" | "preview" | "form">("none")
  const [isDragging, setIsDragging] = useState(false)
  const [isInSnapZone, setIsInSnapZone] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [syncScroll, setSyncScroll] = useState(false)
  const [previewWindowState, setPreviewWindowState] = useState<PreviewWindowState>("normal")
  const [animationState, setAnimationState] = useState<
    "idle" | "minimizing" | "maximizing" | "restoring" | "closing"
  >("idle")
  const containerRef = useRef<HTMLDivElement>(null)
  const formScrollRef = useRef<HTMLDivElement>(null)
  const previewScrollRef = useRef<HTMLDivElement>(null)
  const scrollingFromRef = useRef<"form" | "preview" | null>(null)
  const lastSyncedSectionRef = useRef<string | null>(null)

  // Sync with sidebar collapse state
  useEffect(() => {
    const checkCollapsed = () => {
      const saved = localStorage.getItem("sidebar-collapsed")
      if (saved) setSidebarCollapsed(JSON.parse(saved))
    }
    checkCollapsed()
    window.addEventListener("storage", checkCollapsed)
    return () => window.removeEventListener("storage", checkCollapsed)
  }, [])

  // Load sync scroll preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("journey-form-sync-scroll")
    if (saved) setSyncScroll(JSON.parse(saved))
  }, [])

  // Toggle sync scroll
  const toggleSyncScroll = useCallback(() => {
    setSyncScroll((prev) => {
      const newValue = !prev
      localStorage.setItem("journey-form-sync-scroll", JSON.stringify(newValue))
      return newValue
    })
  }, [])

  // Window control handlers - sequence animation THEN state change
  const handleWindowClose = useCallback(() => {
    setAnimationState("closing")
    setTimeout(() => {
      setPreviewWindowState("closed")
      setAnimationState("idle")
    }, 250)
  }, [])

  const handleWindowMinimize = useCallback(() => {
    setAnimationState("minimizing")
    // Animation plays, THEN we change state (component stays mounted during animation)
    setTimeout(() => {
      setPreviewWindowState("minimized")
      setAnimationState("idle")
    }, 500)
  }, [])

  const handleWindowMaximize = useCallback(() => {
    if (previewWindowState === "fullscreen") {
      // Restore from fullscreen
      setAnimationState("restoring")
      setTimeout(() => {
        setPreviewWindowState("normal")
        setAnimationState("idle")
      }, 250)
    } else {
      // Go to fullscreen
      setAnimationState("maximizing")
      setPreviewWindowState("fullscreen")
      setTimeout(() => {
        setAnimationState("idle")
      }, 250)
    }
  }, [previewWindowState])

  const handleWindowRestore = useCallback(() => {
    setPreviewWindowState("normal")
    setAnimationState("restoring")
    setTimeout(() => {
      setAnimationState("idle")
    }, 400)
  }, [])

  // Scroll sync logic using scroll event handler (only for classic layout)
  useEffect(() => {
    if (!syncScroll || collapsedPanel !== "none" || !isClassicLayout) return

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
  }, [syncScroll, collapsedPanel, isClassicLayout])

  // Load saved width from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      setPreviewWidth(parsed.width ?? DEFAULT_WIDTH)
      // Handle migration from old boolean format to new string format
      if (typeof parsed.collapsed === "boolean") {
        setCollapsedPanel(parsed.collapsed ? "preview" : "none")
      } else {
        setCollapsedPanel(parsed.collapsed ?? "none")
      }
    }
  }, [])

  // Save width to localStorage
  const saveState = useCallback((width: number, collapsed: "none" | "preview" | "form") => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ width, collapsed }))
  }, [])

  // Handle drag start
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  // Handle dragging
  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const containerRect = containerRef.current.getBoundingClientRect()
      const newWidth = ((containerRect.right - e.clientX) / containerRect.width) * 100

      // Zone 1: Collapse preview (< 25%)
      if (newWidth < MIN_PREVIEW_WIDTH) {
        setCollapsedPanel("preview")
        setIsDragging(false)
        setIsInSnapZone(false)
        saveState(DEFAULT_WIDTH, "preview")
      }
      // Zone 5: Collapse form (> 75%)
      else if (newWidth > MAX_PREVIEW_WIDTH) {
        setCollapsedPanel("form")
        setIsDragging(false)
        setIsInSnapZone(false)
        saveState(DEFAULT_WIDTH, "form")
      }
      // Zone 2: Snap to 33% (25-33%)
      else if (newWidth < SNAP_THRESHOLD_LOW) {
        setPreviewWidth(SNAP_THRESHOLD_LOW)
        setIsInSnapZone(true)
        saveState(SNAP_THRESHOLD_LOW, "none")
      }
      // Zone 4: Snap to 67% (67-75%)
      else if (newWidth > SNAP_THRESHOLD_HIGH) {
        setPreviewWidth(SNAP_THRESHOLD_HIGH)
        setIsInSnapZone(true)
        saveState(SNAP_THRESHOLD_HIGH, "none")
      }
      // Zone 3: Normal resize (33-67%)
      else {
        setPreviewWidth(newWidth)
        setIsInSnapZone(false)
        saveState(newWidth, "none")
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setIsInSnapZone(false)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, saveState])

  // Expand collapsed panel - expand to snap position for that side
  const expandPanel = useCallback(
    (fromPanel: "preview" | "form") => {
      setCollapsedPanel("none")
      const targetWidth = fromPanel === "preview" ? SNAP_THRESHOLD_LOW : SNAP_THRESHOLD_HIGH
      setPreviewWidth(targetWidth)
      saveState(targetWidth, "none")
    },
    [saveState]
  )

  // Snap to right position (preview gets more space)
  const snapToRight = useCallback(() => {
    setPreviewWidth(SNAP_THRESHOLD_HIGH)
    saveState(SNAP_THRESHOLD_HIGH, "none")
  }, [saveState])

  const title = mode === "create" ? t("journeys.createNew") : t("journeys.edit")
  const subtitle =
    mode === "create" ? t("journeys.form.createSubtitle") : t("journeys.form.editSubtitle")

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
          <div>
            <Heading level={1} size="xl">
              {title}
            </Heading>
            <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Main Content - Split Layout */}
      <div ref={containerRef} className="flex h-[calc(100vh-73px)]">
        {/* Form Panel - Collapsed rail */}
        {collapsedPanel === "form" ? (
          <div className="flex w-14 flex-col items-center border-r border-gray-200 bg-gray-100/80 pt-6">
            <Button
              variant="ghost"
              onClick={() => expandPanel("form")}
              className={cn(
                "h-auto rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm",
                "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
                "group transition-all duration-150"
              )}
              title={t("journeys.form.showForm")}
            >
              <ChevronRightIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("journeys.form.formPanelTitle")}
            </span>
          </div>
        ) : (
          /* Form Panel - Full */
          <div
            ref={formScrollRef}
            style={
              collapsedPanel === "preview" ? { width: "100%" } : { width: `${100 - previewWidth}%` }
            }
            className={cn(
              "min-w-0 overflow-y-auto",
              "transition-[width] duration-150",
              isDragging && "transition-none select-none"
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
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                  {/* Basic Info Section */}
                  <div data-section="basic-info">
                    <BasicInfoSection
                      title={formState.title}
                      department={formState.department}
                      location={formState.location}
                      onTitleChange={onTitleChange}
                      onDepartmentChange={onDepartmentChange}
                      onLocationChange={onLocationChange}
                      errors={{ title: errors.title }}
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
                            {t("journeys.form.fastTrack")}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-gray-500">
                          {t("journeys.form.fastTrackHelper")}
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
                            {t("journeys.form.fastTrackPhoneRequired")}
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

                  {/* Form Actions - Inside Container */}
                  <div className="border-t border-gray-200 bg-gray-50/50 px-6 py-5">
                    <div className="flex items-center justify-end gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isSubmitting}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting
                          ? mode === "create"
                            ? t("journeys.creating")
                            : t("journeys.saving")
                          : mode === "create"
                            ? t("journeys.create")
                            : t("common.saveChanges")}
                      </Button>
                    </div>
                  </div>
                </div>
              </Form>
            </div>
          </div>
        )}

        {/* Drag Handle (shown when neither panel is collapsed) */}
        {collapsedPanel === "none" && (
          <div className="relative z-[5] flex">
            {/* Drag area - matte black, purple glow when in snap zone */}
            <div
              onMouseDown={handleMouseDown}
              className={cn(
                "relative h-full w-1 cursor-col-resize bg-gray-800 transition-all duration-150",
                "hover:bg-gray-700",
                isDragging && !isInSnapZone && "bg-gray-900",
                isInSnapZone && "bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.6)]"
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
                    isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    isInSnapZone ? "bg-purple-400" : "bg-gray-400"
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
                    isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
                <div
                  className={cn(
                    "h-1 w-1 rounded-full",
                    isInSnapZone ? "bg-purple-400" : "bg-gray-400"
                  )}
                />
              </div>
            </div>

            {/* Arrow indicator button - click to snap right */}
            <Button
              variant="ghost"
              onClick={snapToRight}
              className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
                "flex h-6 w-6 items-center justify-center rounded-full p-0",
                "border border-gray-300 bg-white shadow-sm",
                "text-gray-500 hover:bg-gray-50 hover:text-gray-700",
                "cursor-pointer transition-all duration-150",
                isDragging && !isInSnapZone && "border-gray-400 bg-gray-100 text-gray-700",
                isInSnapZone &&
                  "border-purple-400 bg-purple-50 text-purple-600 shadow-[0_0_8px_rgba(168,85,247,0.4)]"
              )}
              title={t("journeys.form.resizePanel")}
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
                    ? t("journeys.form.disableSyncScroll")
                    : t("journeys.form.enableSyncScroll")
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
        {collapsedPanel === "preview" ? (
          <div className="flex w-14 flex-col items-center border-l border-gray-200 bg-gray-100/80 pt-6">
            <Button
              variant="ghost"
              onClick={() => expandPanel("preview")}
              className={cn(
                "h-auto rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm",
                "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
                "group transition-all duration-150"
              )}
              title={t("journeys.preview.showPreview")}
            >
              <ChevronLeftIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 rotate-180 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("journeys.preview.title")}
            </span>
          </div>
        ) : collapsedPanel === "form" ? (
          /* Preview Panel - Full width when form is collapsed */
          <div
            className={cn("relative flex-1 overflow-hidden p-6", "flex items-start justify-center")}
          >
            {/* eslint-disable crocova/no-hardcoded-text -- SVG technical attributes and demo URL */}
            {/* macOS Sonoma-style wallpaper - bright rolling hills */}
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 1000 600"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="sky-full" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#c9e4f6" />
                  <stop offset="100%" stopColor="#e6f0f7" />
                </linearGradient>
              </defs>
              <rect fill="url(#sky-full)" width="100%" height="100%" />
              <path d="M0,180 Q150,120 350,160 T700,140 T1000,170 V600 H0 Z" fill="#a8d4e6" />
              <path d="M0,220 Q200,170 400,210 T750,190 T1000,220 V600 H0 Z" fill="#8ec4d6" />
              <path d="M0,280 Q180,230 380,260 T720,240 T1000,270 V600 H0 Z" fill="#7cb5aa" />
              <path d="M0,330 Q220,290 420,320 T780,300 T1000,330 V600 H0 Z" fill="#9cc98e" />
              <path d="M0,380 Q160,340 360,370 T700,350 T1000,380 V600 H0 Z" fill="#e8d17d" />
              <path d="M0,430 Q200,400 400,420 T750,400 T1000,430 V600 H0 Z" fill="#df9255" />
              <path d="M0,480 Q180,450 380,470 T720,455 T1000,480 V600 H0 Z" fill="#d97046" />
              <path d="M0,530 Q220,500 420,520 T780,505 T1000,530 V600 H0 Z" fill="#c65d3b" />
            </svg>

            <div className="relative mt-2 h-[calc(100vh-120px)] w-full">
              {/* Show browser frame: normal, fullscreen, OR during animation (keep mounted for animation) */}
              {(previewWindowState === "normal" ||
                previewWindowState === "fullscreen" ||
                animationState === "minimizing" ||
                animationState === "closing") && (
                <BrowserFrame
                  url="careers.yourcompany.com/apply"
                  title={formState.title || "Job Application"}
                  className={cn(
                    "h-full",
                    animationState === "minimizing" && "animate-minimize-genie",
                    animationState === "closing" && "animate-close-window",
                    animationState === "restoring" && "animate-restore-from-dock",
                    animationState === "maximizing" && "animate-zoom-fullscreen",
                    previewWindowState === "fullscreen" &&
                      animationState === "restoring" &&
                      "animate-zoom-restore"
                  )}
                  windowState={previewWindowState}
                  onClose={handleWindowClose}
                  onMinimize={handleWindowMinimize}
                  onMaximize={handleWindowMaximize}
                >
                  <ApplicationPreview
                    formState={formState}
                    customFields={customFields}
                    className="h-full"
                    scrollRef={previewScrollRef}
                  />
                </BrowserFrame>
              )}

              {/* Closed state - button to reopen */}
              {previewWindowState === "closed" && animationState === "idle" && (
                <div className="flex h-full items-center justify-center">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleWindowRestore}
                    className="flex h-auto flex-col items-center gap-3 rounded-2xl border border-white/30 bg-white/20 px-8 py-6 shadow-xl backdrop-blur-xl transition-all hover:bg-white/30"
                  >
                    <div className="flex h-16 w-20 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
                      <div className="flex items-center gap-1 bg-gray-100 px-2 py-1">
                        <div className="h-1.5 w-1.5 rounded-full bg-[#FF5F57]" />
                        <div className="h-1.5 w-1.5 rounded-full bg-[#FFBD2E]" />
                        <div className="h-1.5 w-1.5 rounded-full bg-[#28CA41]" />
                      </div>
                      <div className="flex flex-1 items-center justify-center">
                        <svg
                          className="h-5 w-5 text-gray-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                          />
                        </svg>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {t("journeys.preview.openPreview")}
                    </span>
                  </Button>
                </div>
              )}

              {/* Dock for minimized window */}
              <PreviewDock
                isVisible={previewWindowState === "minimized" && animationState === "idle"}
                onRestore={handleWindowRestore}
                title={formState.title || "Job Application"}
              />
            </div>
            {/* eslint-enable crocova/no-hardcoded-text */}
          </div>
        ) : (
          /* Preview Panel - Normal resizable */
          <div
            style={{ width: `${previewWidth}%` }}
            className={cn(
              "relative overflow-hidden p-6",
              "flex items-start justify-center",
              "transition-[width] duration-150",
              isDragging && "transition-none select-none"
            )}
          >
            {/* eslint-disable crocova/no-hardcoded-text -- SVG technical attributes and demo URL */}
            {/* macOS Sonoma-style wallpaper - bright rolling hills */}
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 1000 600"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="sky-resize" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#c9e4f6" />
                  <stop offset="100%" stopColor="#e6f0f7" />
                </linearGradient>
              </defs>
              <rect fill="url(#sky-resize)" width="100%" height="100%" />
              <path d="M0,180 Q150,120 350,160 T700,140 T1000,170 V600 H0 Z" fill="#a8d4e6" />
              <path d="M0,220 Q200,170 400,210 T750,190 T1000,220 V600 H0 Z" fill="#8ec4d6" />
              <path d="M0,280 Q180,230 380,260 T720,240 T1000,270 V600 H0 Z" fill="#7cb5aa" />
              <path d="M0,330 Q220,290 420,320 T780,300 T1000,330 V600 H0 Z" fill="#9cc98e" />
              <path d="M0,380 Q160,340 360,370 T700,350 T1000,380 V600 H0 Z" fill="#e8d17d" />
              <path d="M0,430 Q200,400 400,420 T750,400 T1000,430 V600 H0 Z" fill="#df9255" />
              <path d="M0,480 Q180,450 380,470 T720,455 T1000,480 V600 H0 Z" fill="#d97046" />
              <path d="M0,530 Q220,500 420,520 T780,505 T1000,530 V600 H0 Z" fill="#c65d3b" />
            </svg>

            <div className="relative mt-2 h-[calc(100vh-120px)] w-full">
              {/* Show browser frame: normal, fullscreen, OR during animation (keep mounted for animation) */}
              {(previewWindowState === "normal" ||
                previewWindowState === "fullscreen" ||
                animationState === "minimizing" ||
                animationState === "closing") && (
                <BrowserFrame
                  url="careers.yourcompany.com/apply"
                  title={formState.title || "Job Application"}
                  className={cn(
                    "h-full",
                    animationState === "minimizing" && "animate-minimize-genie",
                    animationState === "closing" && "animate-close-window",
                    animationState === "restoring" && "animate-restore-from-dock",
                    animationState === "maximizing" && "animate-zoom-fullscreen",
                    previewWindowState === "fullscreen" &&
                      animationState === "restoring" &&
                      "animate-zoom-restore"
                  )}
                  windowState={previewWindowState}
                  onClose={handleWindowClose}
                  onMinimize={handleWindowMinimize}
                  onMaximize={handleWindowMaximize}
                >
                  <ApplicationPreview
                    formState={formState}
                    customFields={customFields}
                    className="h-full"
                    scrollRef={previewScrollRef}
                  />
                </BrowserFrame>
              )}

              {/* Closed state - button to reopen */}
              {previewWindowState === "closed" && animationState === "idle" && (
                <div className="flex h-full items-center justify-center">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleWindowRestore}
                    className="flex h-auto flex-col items-center gap-3 rounded-2xl border border-white/30 bg-white/20 px-8 py-6 shadow-xl backdrop-blur-xl transition-all hover:bg-white/30"
                  >
                    <div className="flex h-16 w-20 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
                      <div className="flex items-center gap-1 bg-gray-100 px-2 py-1">
                        <div className="h-1.5 w-1.5 rounded-full bg-[#FF5F57]" />
                        <div className="h-1.5 w-1.5 rounded-full bg-[#FFBD2E]" />
                        <div className="h-1.5 w-1.5 rounded-full bg-[#28CA41]" />
                      </div>
                      <div className="flex flex-1 items-center justify-center">
                        <svg
                          className="h-5 w-5 text-gray-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                          />
                        </svg>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {t("journeys.preview.openPreview")}
                    </span>
                  </Button>
                </div>
              )}

              {/* Dock for minimized window */}
              <PreviewDock
                isVisible={previewWindowState === "minimized" && animationState === "idle"}
                onRestore={handleWindowRestore}
                title={formState.title || "Job Application"}
              />
            </div>
            {/* eslint-enable crocova/no-hardcoded-text */}
          </div>
        )}
      </div>
    </div>
  )
}
