"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { RichTextEditorRef } from "@/components/ui-v3/atoms/rich-text-editor"
import { useAuth } from "@/contexts/auth"
import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  EmailTemplateFormErrors,
  EmailTemplateFormState,
  EmailVariable,
  TemplatePreviewData,
} from "@/types/email-template"
import { initialTemplatePreviewData } from "@/types/email-template"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { ChevronLeftIcon, ChevronRightIcon } from "../atoms/icons"
import { EmailPreview } from "../molecules/email-preview"
import {
  EditorHeader,
  EMAIL_TEMPLATE_STATUS_CONFIG,
  getStatusConfig,
} from "../organisms/editor-header"
import {
  BasicInfoSection,
  EmailBodySection,
  VariablePalette,
} from "../organisms/email-template-form"
import { PreviewWindowContainer } from "../organisms/preview-window-container"

// Type for active field tracking
type ActiveField = "name" | "subject" | "body"

interface EmailTemplateFormTemplateProps {
  // Mode
  readonly mode: "create" | "edit"
  readonly templateId?: string

  // Form state
  readonly formState: EmailTemplateFormState

  // Form errors
  readonly errors: EmailTemplateFormErrors

  // Loading states
  readonly isSubmitting: boolean
  readonly isChangingStatus?: boolean

  // Form handlers
  readonly onNameChange: (name: string) => void
  readonly onSubjectChange: (subject: string) => void
  readonly onCategoryChange: (category: string) => void
  readonly onStatusChange: (status: string) => void
  readonly onDescriptionChange: (description: string) => void
  readonly onBodyChange: (body: string) => void

  // Actions
  readonly onSubmit: () => void
  readonly onCancel: () => void
  readonly onPublish?: () => void
  readonly onArchive?: () => void
}

// Resizable panel constants
const STORAGE_KEY = "email-template-preview-width"
const DEFAULT_WIDTH = 42 // percentage
const MIN_PREVIEW_WIDTH = 25 // preview collapse threshold
const MAX_PREVIEW_WIDTH = 75 // form collapse threshold (100 - 25 = 75)
const SNAP_ZONE = 8 // percentage - size of snap zone before collapse
const SNAP_THRESHOLD_LOW = MIN_PREVIEW_WIDTH + SNAP_ZONE // 33% - snap point before preview collapse
const SNAP_THRESHOLD_HIGH = MAX_PREVIEW_WIDTH - SNAP_ZONE // 67% - snap point before form collapse

// Resize zone types
type ResizeZone = "collapse-preview" | "collapse-form" | "snap-low" | "snap-high" | "normal"

interface ResizeZoneResult {
  zone: ResizeZone
  width: number
  collapsed: "none" | "preview" | "form"
  isInSnapZone: boolean
}

/**
 * Determine the resize zone based on the new width.
 * Returns the zone type, adjusted width, collapse state, and snap zone indicator.
 */
function determineResizeZone(newWidth: number): ResizeZoneResult {
  // Zone 1: Collapse preview (< 25%)
  if (newWidth < MIN_PREVIEW_WIDTH) {
    return {
      zone: "collapse-preview",
      width: DEFAULT_WIDTH,
      collapsed: "preview",
      isInSnapZone: false,
    }
  }
  // Zone 5: Collapse form (> 75%)
  if (newWidth > MAX_PREVIEW_WIDTH) {
    return { zone: "collapse-form", width: DEFAULT_WIDTH, collapsed: "form", isInSnapZone: false }
  }
  // Zone 2: Snap to 33% (25-33%)
  if (newWidth < SNAP_THRESHOLD_LOW) {
    return { zone: "snap-low", width: SNAP_THRESHOLD_LOW, collapsed: "none", isInSnapZone: true }
  }
  // Zone 4: Snap to 67% (67-75%)
  if (newWidth > SNAP_THRESHOLD_HIGH) {
    return { zone: "snap-high", width: SNAP_THRESHOLD_HIGH, collapsed: "none", isInSnapZone: true }
  }
  // Zone 3: Normal resize (33-67%)
  return { zone: "normal", width: newWidth, collapsed: "none", isInSnapZone: false }
}

// Section divider component
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

// Mode-status combination type for action configuration
type ModeStatus = "create" | "edit-published" | "edit-draft" | "edit-archived"

/**
 * Get the mode-status key for action configuration lookup.
 */
function getModeStatusKey(mode: "create" | "edit", status?: string): ModeStatus {
  if (mode === "create") return "create"
  if (status === "PUBLISHED") return "edit-published"
  if (status === "ARCHIVED") return "edit-archived"
  return "edit-draft"
}

// Static label keys for save actions by mode-status
const SAVE_ACTION_LABELS: Record<ModeStatus, { labelKey: string; loadingLabelKey: string }> = {
  create: { labelKey: "emailTemplates.actions.saveDraft", loadingLabelKey: "common.saving" },
  "edit-published": {
    labelKey: "emailTemplates.actions.saveChanges",
    loadingLabelKey: "common.saving",
  },
  "edit-draft": { labelKey: "common.saveChanges", loadingLabelKey: "common.saving" },
  "edit-archived": { labelKey: "common.saveChanges", loadingLabelKey: "common.saving" },
}

// Static styling for save actions by mode-status
const SAVE_ACTION_STYLES: Record<
  ModeStatus,
  { variant?: "outline" | "default"; className?: string; showChevron?: boolean }
> = {
  create: { variant: "outline" },
  "edit-published": { className: "bg-[#a800b7] hover:bg-[#8a0194]", showChevron: true },
  "edit-draft": { variant: "outline", showChevron: true },
  "edit-archived": { variant: "outline", showChevron: true },
}

interface PrimaryActionParams {
  modeStatus: ModeStatus
  onPublish?: () => void
  isActionDisabled: boolean
  isChangingStatus: boolean
  t: (key: string) => string
}

/**
 * Build primary action configuration based on mode-status.
 * Extracted to reduce component complexity.
 */
function buildPrimaryAction({
  modeStatus,
  onPublish,
  isActionDisabled,
  isChangingStatus,
  t,
}: PrimaryActionParams) {
  if ((modeStatus === "create" || modeStatus === "edit-draft") && onPublish) {
    return {
      label: t("emailTemplates.actions.publish"),
      loadingLabel: t("emailTemplates.actions.publishing"),
      onClick: onPublish,
      disabled: isActionDisabled,
      isLoading: isChangingStatus,
      className: "bg-[#a800b7] hover:bg-[#8a0194]",
      showChevron: true,
    }
  }
  if (modeStatus === "edit-archived" && onPublish) {
    return {
      label: t("emailTemplates.actions.restore"),
      loadingLabel: t("emailTemplates.actions.restoring"),
      onClick: onPublish,
      disabled: isActionDisabled,
      isLoading: isChangingStatus,
      variant: "outline" as const,
    }
  }
  return undefined
}

// eslint-disable-next-line sonarjs/cognitive-complexity -- Complex form template with resizable panels, preview window, and editor state
export function EmailTemplateFormTemplate({
  mode,
  templateId: _templateId,
  formState,
  errors,
  isSubmitting,
  isChangingStatus = false,
  onNameChange,
  onSubjectChange,
  onCategoryChange,
  onStatusChange: _onStatusChange,
  onDescriptionChange: _onDescriptionChange,
  onBodyChange,
  onSubmit,
  onCancel,
  onPublish,
  onArchive,
}: EmailTemplateFormTemplateProps) {
  const t = useTranslations()
  const { user } = useAuth()
  const [previewData, setPreviewData] = useState<TemplatePreviewData>(initialTemplatePreviewData)
  const status = formState.status

  // Resizable preview panel state
  const [previewWidth, setPreviewWidth] = useState(DEFAULT_WIDTH)
  const [collapsedPanel, setCollapsedPanel] = useState<"none" | "preview" | "form">("none")
  const [isDragging, setIsDragging] = useState(false)
  const [isInSnapZone, setIsInSnapZone] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Preview window state (using shareable hook)
  const previewWindow = usePreviewWindow()

  // Active field tracking for variable insertion
  const [activeField, setActiveField] = useState<ActiveField>("body")
  const editorRef = useRef<RichTextEditorRef>(null)

  // Highlighted variable state (when clicking a variable in the editor)
  const [highlightedVariable, setHighlightedVariable] = useState<string | null>(null)
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Handler for changing preview values
  const handlePreviewValueChange = useCallback((key: keyof TemplatePreviewData, value: string) => {
    setPreviewData((prev) => ({ ...prev, [key]: value }))
  }, [])

  // Handle variable insertion - now only for body editor (name/subject use TokenizedInput with drag-drop)
  const handleVariableInsert = useCallback(
    (variable: EmailVariable) => {
      const text = variable.syntax

      if (activeField === "body" && editorRef.current?.editor) {
        editorRef.current.editor.chain().focus().insertContent(text).run()
      } else if (activeField === "subject") {
        // For TokenizedInput fields, append to end (drag-drop is preferred for position control)
        onSubjectChange(formState.subject + text)
      } else if (activeField === "name") {
        onNameChange(formState.name + text)
      }
    },
    [activeField, formState.subject, formState.name, onSubjectChange, onNameChange]
  )

  // Handle variable click in editor - highlight in palette
  const handleVariableClick = useCallback((variableKey: string) => {
    // Clear any existing timeout
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current)
    }
    // Set highlighted variable
    setHighlightedVariable(variableKey)
    // Auto-clear after 2 seconds
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedVariable(null)
    }, 2000)
  }, [])

  // Cleanup highlight timeout on unmount
  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current)
      }
    }
  }, [])

  // Save state to localStorage
  const saveState = useCallback((width: number, collapsed: "none" | "preview" | "form") => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ width, collapsed }))
  }, [])

  // Load saved state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const { width, collapsed } = JSON.parse(saved)
        setPreviewWidth(width)
        setCollapsedPanel(collapsed)
      } catch {
        // Ignore invalid saved state
      }
    }
  }, [])

  // Handle drag start
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  // Handle dragging with 5-zone logic
  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const containerRect = containerRef.current.getBoundingClientRect()
      const newWidth = ((containerRect.right - e.clientX) / containerRect.width) * 100

      const result = determineResizeZone(newWidth)
      setPreviewWidth(result.width)
      setIsInSnapZone(result.isInSnapZone)
      saveState(result.width, result.collapsed)

      // Stop dragging if panel was collapsed
      if (result.collapsed !== "none") {
        setCollapsedPanel(result.collapsed)
        setIsDragging(false)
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

  // Expand collapsed panel
  const expandPanel = useCallback(
    (fromPanel: "preview" | "form") => {
      setCollapsedPanel("none")
      const targetWidth = fromPanel === "preview" ? SNAP_THRESHOLD_LOW : SNAP_THRESHOLD_HIGH
      setPreviewWidth(targetWidth)
      saveState(targetWidth, "none")
    },
    [saveState]
  )

  // Snap to default position (42%)
  const snapToDefault = useCallback(() => {
    setPreviewWidth(DEFAULT_WIDTH)
    setCollapsedPanel("none")
    saveState(DEFAULT_WIDTH, "none")
  }, [saveState])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  const title = mode === "create" ? t("emailTemplates.createNew") : t("emailTemplates.edit")
  const subtitle =
    mode === "create" ? t("emailTemplates.createNewSubtitle") : t("emailTemplates.editSubtitle")

  // Build status config for EditorHeader
  const statusConfig =
    mode === "edit" && status
      ? getStatusConfig(
          status,
          EMAIL_TEMPLATE_STATUS_CONFIG,
          t(`emailTemplates.status.${status.toLowerCase()}`)
        )
      : undefined

  // Determine mode-status key for action configuration
  const modeStatus = getModeStatusKey(mode, status)
  const isActionDisabled = isSubmitting || isChangingStatus

  // Build save action from config lookup
  const saveLabels = SAVE_ACTION_LABELS[modeStatus]
  const saveStyles = SAVE_ACTION_STYLES[modeStatus]
  const saveAction = {
    label: t(saveLabels.labelKey),
    loadingLabel: t(saveLabels.loadingLabelKey),
    onClick: onSubmit,
    disabled: isActionDisabled,
    isLoading: isSubmitting,
    ...saveStyles,
  }

  // Build primary action using extracted helper
  const primaryAction = buildPrimaryAction({
    modeStatus,
    onPublish,
    isActionDisabled,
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
        cancelAction={{
          label: t("common.cancel"),
          onClick: onCancel,
          disabled: isSubmitting || isChangingStatus,
          variant: "ghost",
          className: "text-gray-600 hover:text-gray-900",
        }}
        dangerAction={
          mode === "edit" && status === "PUBLISHED" && onArchive
            ? {
                label: t("emailTemplates.actions.archive"),
                loadingLabel: t("emailTemplates.actions.archiving"),
                onClick: onArchive,
                disabled: isSubmitting || isChangingStatus,
                isLoading: isChangingStatus,
                className: "bg-gray-600 text-white hover:bg-gray-700",
              }
            : undefined
        }
        saveAction={saveAction}
        primaryAction={primaryAction}
      />

      {/* Content - Resizable Split Panel */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden">
        {/* Form Panel - Collapsed rail */}
        {collapsedPanel === "form" ? (
          <div className="flex w-14 flex-col items-center border-r border-gray-200 bg-gray-100/80 pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => expandPanel("form")}
              className={cn(
                "h-auto rounded-sm border border-gray-200 bg-white p-2.5 shadow-sm",
                "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
                "group transition-all duration-150"
              )}
              title={t("emailTemplates.showForm")}
            >
              <ChevronRightIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("emailTemplates.formPanelTitle")}
            </span>
          </div>
        ) : (
          /* Form Panel - Full */
          <div
            style={
              collapsedPanel === "preview" ? { width: "100%" } : { width: `${100 - previewWidth}%` }
            }
            className={cn(
              "min-w-0 overflow-y-auto border-r border-gray-200 bg-gray-50",
              "transition-[width] duration-150",
              isDragging && "transition-none select-none"
            )}
          >
            <div className="flex gap-6 px-6 py-4">
              {/* Form Card */}
              <Form onSubmit={handleSubmit} className="min-w-0 flex-1">
                <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
                  {/* Basic Info Section */}
                  <BasicInfoSection
                    name={formState.name}
                    subject={formState.subject}
                    category={formState.category}
                    onNameChange={onNameChange}
                    onSubjectChange={onSubjectChange}
                    onCategoryChange={onCategoryChange}
                    errors={errors}
                    onNameFocus={() => setActiveField("name")}
                    onSubjectFocus={() => setActiveField("subject")}
                  />

                  <SectionDivider />

                  {/* Email Body Section */}
                  <EmailBodySection
                    body={formState.body}
                    onBodyChange={onBodyChange}
                    errors={errors}
                    editorRef={editorRef}
                    onBodyFocus={() => setActiveField("body")}
                    onVariableClick={handleVariableClick}
                  />
                </div>
              </Form>

              {/* Variable Palette - Hidden when preview > 52% to give editor more space */}
              {previewWidth <= 52 && (
                <div className="sticky top-8 h-fit w-80 flex-shrink-0">
                  <div
                    className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm"
                    style={{ height: "600px" }}
                  >
                    <VariablePalette
                      onInsert={handleVariableInsert}
                      previewValues={previewData}
                      onPreviewValueChange={handlePreviewValueChange}
                      highlightedVariableKey={highlightedVariable}
                    />
                  </div>
                </div>
              )}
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
              type="button"
              variant="ghost"
              onClick={snapToDefault}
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
              title={t("emailTemplates.resizePanel")}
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
                  d="M13 5l7 7-7 7m-8-14l7 7-7 7"
                />
              </svg>
            </Button>
          </div>
        )}

        {/* Preview Panel - Collapsed rail */}
        {collapsedPanel === "preview" ? (
          <div className="flex w-14 flex-col items-center border-l border-gray-200 bg-gray-100/80 pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => expandPanel("preview")}
              className={cn(
                "h-auto rounded-sm border border-gray-200 bg-white p-2.5 shadow-sm",
                "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
                "group transition-all duration-150"
              )}
              title={t("emailTemplates.showPreview")}
            >
              <ChevronLeftIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 rotate-180 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("emailTemplates.preview.title")}
            </span>
          </div>
        ) : (
          /* Preview Panel - Using PreviewWindowContainer organism */
          <div
            style={collapsedPanel === "form" ? { width: "100%" } : { width: `${previewWidth}%` }}
            className={cn(
              "relative flex h-full flex-col overflow-hidden",
              "transition-[width] duration-150",
              isDragging && "transition-none select-none"
            )}
          >
            <PreviewWindowContainer
              windowState={previewWindow.previewWindowState}
              animationState={previewWindow.animationState}
              onClose={previewWindow.handleWindowClose}
              onMinimize={previewWindow.handleWindowMinimize}
              onMaximize={previewWindow.handleWindowMaximize}
              onRestore={previewWindow.handleWindowRestore}
              title={formState.subject || t("emailTemplates.preview.title")}
              url={t("emailTemplates.preview.gmailUrl")}
              backgroundGradientId="email-sky"
              reopenLabel={t("emailTemplates.preview.openPreview")}
              windowRef={previewWindow.windowRef}
            >
              <EmailPreview
                subject={formState.subject}
                body={formState.body}
                previewData={previewData}
                senderName={user?.name || undefined}
                senderEmail={user?.email}
                senderImage={user?.image}
              />
            </PreviewWindowContainer>
          </div>
        )}
      </div>
    </div>
  )
}
