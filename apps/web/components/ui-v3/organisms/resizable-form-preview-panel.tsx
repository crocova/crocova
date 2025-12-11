import type { RefObject } from "react"

import { cn } from "@/lib/utils"

import { CollapsedPanelRail } from "../molecules/collapsed-panel-rail"
import { ResizableDivider } from "../molecules/resizable-divider"

export interface ResizableFormPreviewPanelProps {
  // Panel states from useResizablePanel
  readonly previewWidth: number
  readonly collapsedPanel: "none" | "preview" | "form"
  readonly isDragging: boolean
  readonly isInSnapZone: boolean

  // Panel content
  readonly formPanel: React.ReactNode
  readonly previewPanel: React.ReactNode

  // Drag handlers from useResizablePanel
  readonly onMouseDown: (e: React.MouseEvent) => void
  readonly onSnapToRight: () => void
  readonly onExpandPreview: () => void
  readonly onExpandForm: () => void

  // Optional sync scroll (journey-specific)
  readonly showSyncScroll?: boolean
  readonly syncScrollEnabled?: boolean
  readonly onToggleSyncScroll?: () => void

  // Labels for accessibility and UI
  readonly formExpandLabel: string
  readonly previewExpandLabel: string
  readonly resizePanelLabel: string
  readonly enableSyncScrollLabel?: string
  readonly disableSyncScrollLabel?: string

  // Refs (for scroll sync if used)
  readonly containerRef?: RefObject<HTMLDivElement>
}

/**
 * Complete resizable split-panel layout for form + preview.
 * Orchestrates all resize, collapse, and expand functionality.
 *
 * Features:
 * - Resizable divider with 5-zone drag logic
 * - Collapsed panel rails with expand buttons
 * - Smooth width transitions
 * - Optional sync scroll toggle (journey-specific)
 * - Prevents transitions during drag for smooth interaction
 *
 * @example
 * ```tsx
 * const resizable = useResizablePanel({
 *   storageKey: "my-panel-width"
 * })
 *
 * <ResizableFormPreviewPanel
 *   {...resizable}
 *   formPanel={<MyForm />}
 *   previewPanel={<MyPreview />}
 *   onExpandPreview={() => resizable.expandPanel("preview")}
 *   onExpandForm={() => resizable.expandPanel("form")}
 *   formExpandLabel="Show Form"
 *   previewExpandLabel="Show Preview"
 *   resizePanelLabel="Resize panel"
 * />
 * ```
 */
export function ResizableFormPreviewPanel({
  previewWidth,
  collapsedPanel,
  isDragging,
  isInSnapZone,
  formPanel,
  previewPanel,
  onMouseDown,
  onSnapToRight,
  onExpandPreview,
  onExpandForm,
  showSyncScroll = false,
  syncScrollEnabled = false,
  onToggleSyncScroll,
  formExpandLabel,
  previewExpandLabel,
  resizePanelLabel,
  enableSyncScrollLabel,
  disableSyncScrollLabel,
  containerRef,
}: ResizableFormPreviewPanelProps) {
  return (
    <div ref={containerRef} className="flex h-[calc(100vh-73px)]">
      {/* Form Panel - Collapsed Rail or Full Panel */}
      {collapsedPanel === "form" ? (
        <CollapsedPanelRail
          side="left"
          label={formExpandLabel}
          onExpand={onExpandForm}
          expandTooltip={formExpandLabel}
        />
      ) : (
        <div
          style={
            collapsedPanel === "preview" ? { width: "100%" } : { width: `${100 - previewWidth}%` }
          }
          className={cn(
            "min-w-0 overflow-y-auto",
            "transition-[width] duration-150",
            isDragging && "transition-none select-none"
          )}
        >
          {formPanel}
        </div>
      )}

      {/* Resizable Divider (shown when neither panel is collapsed) */}
      {collapsedPanel === "none" && (
        <ResizableDivider
          isDragging={isDragging}
          isInSnapZone={isInSnapZone}
          onMouseDown={onMouseDown}
          onSnapToRight={onSnapToRight}
          showSyncScroll={showSyncScroll}
          syncScrollEnabled={syncScrollEnabled}
          onToggleSyncScroll={onToggleSyncScroll}
          resizePanelLabel={resizePanelLabel}
          enableSyncScrollLabel={enableSyncScrollLabel}
          disableSyncScrollLabel={disableSyncScrollLabel}
        />
      )}

      {/* Preview Panel - Collapsed Rail or Full/Resizable Panel */}
      {collapsedPanel === "preview" ? (
        <CollapsedPanelRail
          side="right"
          label={previewExpandLabel}
          onExpand={onExpandPreview}
          expandTooltip={previewExpandLabel}
        />
      ) : (
        <div
          style={collapsedPanel === "form" ? { width: "100%" } : { width: `${previewWidth}%` }}
          className={cn(
            "relative overflow-hidden",
            "transition-[width] duration-150",
            isDragging && "transition-none select-none"
          )}
        >
          {previewPanel}
        </div>
      )}
    </div>
  )
}
