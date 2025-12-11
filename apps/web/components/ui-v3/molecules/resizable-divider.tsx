import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { DragHandleIndicator } from "../atoms/drag-handle-indicator"

export interface ResizableDividerProps {
  readonly isDragging: boolean
  readonly isInSnapZone: boolean
  readonly onMouseDown: (e: React.MouseEvent) => void
  readonly onSnapToRight: () => void
  readonly showSyncScroll?: boolean
  readonly syncScrollEnabled?: boolean
  readonly onToggleSyncScroll?: () => void
  readonly resizePanelLabel: string
  readonly toggleSyncScrollLabel?: string
  readonly enableSyncScrollLabel?: string
  readonly disableSyncScrollLabel?: string
}

/**
 * Resizable divider with drag handle, snap button, and optional sync scroll button.
 * Used to separate form and preview panels with 5-zone resize logic.
 *
 * Features:
 * - Vertical drag area with three-dot indicators
 * - Snap-to-right button (67% width)
 * - Optional sync scroll toggle (journey-specific)
 * - Visual feedback for snap zones
 *
 * @example
 * ```tsx
 * <ResizableDivider
 *   isDragging={isDragging}
 *   isInSnapZone={isInSnapZone}
 *   onMouseDown={handleMouseDown}
 *   onSnapToRight={snapToRight}
 *   resizePanelLabel="Resize panel"
 * />
 * ```
 */
export function ResizableDivider({
  isDragging,
  isInSnapZone,
  onMouseDown,
  onSnapToRight,
  showSyncScroll = false,
  syncScrollEnabled = false,
  onToggleSyncScroll,
  resizePanelLabel,
  toggleSyncScrollLabel,
  enableSyncScrollLabel,
  disableSyncScrollLabel,
}: ResizableDividerProps) {
  return (
    <div className="relative z-[5] flex">
      {/* Drag area - matte black, purple glow when in snap zone */}
      <div
        onMouseDown={onMouseDown}
        className={cn(
          "relative h-full w-1 cursor-col-resize bg-gray-800 transition-all duration-150",
          "hover:bg-gray-700",
          isDragging && !isInSnapZone && "bg-gray-900",
          isInSnapZone && "bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.6)]"
        )}
      >
        <DragHandleIndicator position="top" isInSnapZone={isInSnapZone} />
        <DragHandleIndicator position="bottom" isInSnapZone={isInSnapZone} />
      </div>

      {/* Arrow indicator button - click to snap right */}
      <Button
        type="button"
        variant="ghost"
        onClick={onSnapToRight}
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
        title={resizePanelLabel}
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

      {/* Sync scroll toggle button (only for classic layout in journey template) */}
      {showSyncScroll && onToggleSyncScroll && (
        <Button
          type="button"
          variant="ghost"
          onClick={onToggleSyncScroll}
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[28px]",
            "flex h-5 w-5 items-center justify-center rounded-full p-0",
            "border shadow-sm transition-all duration-150",
            syncScrollEnabled
              ? "border-purple-300 bg-purple-100 text-purple-600"
              : "border-gray-300 bg-white text-gray-400 hover:bg-gray-50 hover:text-gray-600"
          )}
          title={
            toggleSyncScrollLabel ||
            (syncScrollEnabled ? disableSyncScrollLabel : enableSyncScrollLabel)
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
  )
}
