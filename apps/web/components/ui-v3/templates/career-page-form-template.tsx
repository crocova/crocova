"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { ChevronLeftIcon } from "../atoms/icons"
import { CareerPagePreview } from "../molecules/career-page-preview"
import {
  EditorHeader,
  getStatusConfig,
  type VersionHistoryConfig,
} from "../organisms/editor-header"
import { PreviewWindowContainer } from "../organisms/preview-window-container"

// Career page types (matching client.tsx)
interface Perk {
  id: string
  icon: string
  title: string
  description?: string
  order: number
}

interface Testimonial {
  id: string
  employeeName: string
  employeeRole?: string
  employeePhoto?: string
  quote: string
  order: number
}

interface GalleryItem {
  id: string
  type: "IMAGE" | "VIDEO"
  url: string
  caption?: string
  order: number
}

interface SocialLinks {
  twitter?: string
  linkedin?: string
  facebook?: string
  instagram?: string
  glassdoor?: string
  website?: string
}

export interface CareerPageFormData {
  id: string
  organizationId: string
  status: "DRAFT" | "PUBLISHED"
  template: "SIMPLE" | "BOLD"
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
  aboutTitle?: string
  aboutContent?: string
  gaTrackingId?: string
  customHeadCode?: string
  customBodyCode?: string
  socialLinks?: SocialLinks
  jobsShowSearch: boolean
  perks: Perk[]
  testimonials: Testimonial[]
  gallery: GalleryItem[]
}

interface LinkAction {
  label: string
  onClick: () => void
  disabled: boolean
  title: string
}

export interface CareerPageFormTemplateProps {
  // Data
  readonly careerPage: CareerPageFormData
  readonly organizationName: string
  readonly organizationLogo?: string
  readonly organizationSlug: string
  readonly locale: string

  // Loading states
  readonly isSaving: boolean
  readonly isPublishing: boolean
  readonly isDirty?: boolean // Has unsaved changes

  // Content
  readonly children: React.ReactNode

  // Actions
  readonly onCancel: () => void
  readonly onSave: () => void
  readonly onPublish: () => void
  readonly onUnpublish: () => void

  // Link actions (copy/open public page)
  readonly copyLinkAction?: LinkAction
  readonly openLinkAction?: LinkAction

  // Version history config (for popover)
  readonly versionHistoryConfig?: VersionHistoryConfig
}

// Resizable panel constants
const STORAGE_KEY = "career-page-preview-width"
const DEFAULT_WIDTH = 67 // percentage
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

// Career page status config (labels are overridden by getStatusConfig with translations)
const CAREER_PAGE_STATUS_CONFIG: Record<
  "PUBLISHED" | "DRAFT",
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  PUBLISHED: {
    label: "", // Replaced by translation in getStatusConfig
    bgClass: "bg-green-50",
    textClass: "text-green-700",
    dotClass: "bg-green-500",
  },
  DRAFT: {
    label: "", // Replaced by translation in getStatusConfig
    bgClass: "bg-yellow-50",
    textClass: "text-yellow-700",
    dotClass: "bg-yellow-500",
  },
}

// eslint-disable-next-line sonarjs/cognitive-complexity -- Complex UI template with multiple conditions
export function CareerPageFormTemplate({
  careerPage,
  organizationName,
  organizationLogo,
  organizationSlug,
  locale,
  isSaving,
  isPublishing,
  isDirty = false,
  children,
  onCancel,
  onSave,
  onPublish,
  onUnpublish,
  copyLinkAction,
  openLinkAction,
  versionHistoryConfig,
}: CareerPageFormTemplateProps) {
  const t = useTranslations()

  // Resizable preview panel state
  const [previewWidth, setPreviewWidth] = useState(DEFAULT_WIDTH)
  const [collapsedPanel, setCollapsedPanel] = useState<"none" | "preview" | "form">("none")
  const [isDragging, setIsDragging] = useState(false)
  const [isInSnapZone, setIsInSnapZone] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Preview window state (using shareable hook)
  const previewWindow = usePreviewWindow()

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

  // Snap to default position (67%)
  const snapToDefault = useCallback(() => {
    setPreviewWidth(DEFAULT_WIDTH)
    setCollapsedPanel("none")
    saveState(DEFAULT_WIDTH, "none")
  }, [saveState])

  const status = careerPage.status
  const isPublished = status === "PUBLISHED"

  // Build status config for EditorHeader
  const statusConfig = getStatusConfig(
    status,
    CAREER_PAGE_STATUS_CONFIG,
    t(`careerPage.status.${status.toLowerCase()}`)
  )

  const isActionDisabled = isSaving || isPublishing

  // Build actions
  const cancelAction = {
    label: t("common.cancel"),
    onClick: onCancel,
    disabled: isActionDisabled,
    variant: "ghost" as const,
    className: "text-gray-600 hover:text-gray-900",
  }

  const saveAction = {
    label: isDirty ? t("common.saveChanges") : t("common.saved"),
    loadingLabel: t("common.saving"),
    onClick: onSave,
    disabled: isActionDisabled || !isDirty,
    isLoading: isSaving,
    variant: "outline" as const,
  }

  const primaryAction = isPublished
    ? {
        label: t("careerPage.unpublish"),
        loadingLabel: t("careerPage.unpublishing"),
        onClick: onUnpublish,
        disabled: isActionDisabled,
        isLoading: isPublishing,
        variant: "warning" as const,
      }
    : {
        label: t("careerPage.publish"),
        loadingLabel: t("careerPage.publishing"),
        onClick: onPublish,
        disabled: isActionDisabled,
        isLoading: isPublishing,
        className: "bg-[#a800b7] hover:bg-[#8a0194]",
        showChevron: true,
      }

  // Preview URL
  const previewUrl = `${locale}/careers/${organizationSlug}`

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <EditorHeader
        title={t("careerPage.title")}
        subtitle={t("careerPage.subtitle")}
        onBack={onCancel}
        status={{ value: status, config: statusConfig }}
        versionHistoryConfig={versionHistoryConfig}
        copyLinkAction={copyLinkAction}
        openLinkAction={openLinkAction}
        cancelAction={cancelAction}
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
              title={t("careerPage.showForm")}
            >
              <ChevronLeftIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("careerPage.formPanelTitle")}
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
            <div className="px-6 py-4">
              {/* Form content passed as children */}
              <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
                {children}
              </div>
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
              title={t("careerPage.resizePanel")}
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
              title={t("careerPage.showPreview")}
            >
              <ChevronLeftIcon
                size="sm"
                className="text-gray-500 transition-colors group-hover:text-purple-600"
              />
            </Button>
            <span className="mt-3 rotate-180 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]">
              {t("careerPage.preview.label")}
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
              title={organizationName}
              url={previewUrl}
              backgroundGradientId="career-purple"
              reopenLabel={t("careerPage.openPreview")}
              windowRef={previewWindow.windowRef}
            >
              <CareerPagePreview
                data={careerPage}
                organizationName={organizationName}
                organizationLogo={organizationLogo}
              />
            </PreviewWindowContainer>
          </div>
        )}
      </div>
    </div>
  )
}
