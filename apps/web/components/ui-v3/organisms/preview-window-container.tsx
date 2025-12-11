import type { AnimationState } from "@/hooks/usePreviewWindow"
import { cn } from "@/lib/utils"

import { MacOSWallpaper } from "../atoms/macos-wallpaper"
import type { PreviewWindowState } from "../molecules/browser-frame"
import { BrowserFrame } from "../molecules/browser-frame"
import { PreviewDock } from "../molecules/preview-dock"
import { PreviewReopenButton } from "../molecules/preview-reopen-button"

export interface PreviewWindowContainerProps {
  // Window state
  readonly windowState: PreviewWindowState
  readonly animationState: AnimationState

  // Window controls
  readonly onClose: () => void
  readonly onMinimize: () => void
  readonly onMaximize: () => void
  readonly onRestore: () => void

  // Content
  readonly children: React.ReactNode
  readonly title: string
  readonly url?: string

  // Styling
  readonly className?: string
  readonly backgroundGradientId?: string

  // Labels
  readonly reopenLabel?: string

  // Ref for Motion One animations
  readonly windowRef?: React.RefObject<HTMLDivElement | null>
}

/**
 * Complete preview window container with macOS-style window management.
 * Orchestrates window states, animations, dock, and reopen button.
 *
 * Features:
 * - macOS wallpaper background
 * - BrowserFrame with traffic lights and URL bar
 * - Window state management (normal, minimized, closed, fullscreen)
 * - Smooth animations (minimize genie, close, maximize, restore)
 * - Dock for minimized windows
 * - Reopen button for closed windows
 *
 * @example
 * ```tsx
 * const window = usePreviewWindow()
 *
 * <PreviewWindowContainer
 *   windowState={window.previewWindowState}
 *   animationState={window.animationState}
 *   onClose={window.handleWindowClose}
 *   onMinimize={window.handleWindowMinimize}
 *   onMaximize={window.handleWindowMaximize}
 *   onRestore={window.handleWindowRestore}
 *   title="Job Application"
 *   url="careers.yourcompany.com/apply"
 *   reopenLabel="Open Preview"
 * >
 *   <ApplicationPreview {...} />
 * </PreviewWindowContainer>
 * ```
 */
export function PreviewWindowContainer({
  windowState,
  animationState,
  onClose,
  onMinimize,
  onMaximize,
  onRestore,
  children,
  title,
  url,
  className,
  backgroundGradientId = "preview-sky",
  reopenLabel = "Open Preview",
  windowRef,
}: PreviewWindowContainerProps) {
  // Keep BrowserFrame mounted during animations, when minimized, AND when closed to preserve windowRef
  const isWindowVisible = windowState === "normal" || windowState === "fullscreen"
  const isAnimating =
    animationState === "minimizing" ||
    animationState === "closing" ||
    animationState === "restoring" ||
    animationState === "maximizing"
  const isMinimized = windowState === "minimized"
  const isClosed = windowState === "closed"
  const showBrowserFrame = isWindowVisible || isAnimating || isMinimized || isClosed

  const showReopenButton = windowState === "closed" && animationState === "idle"
  const showDock = windowState === "minimized" && animationState === "idle"

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden",
        className
      )}
    >
      {/* macOS Wallpaper Background */}
      <MacOSWallpaper
        className="absolute inset-0 h-full w-full"
        gradientId={backgroundGradientId}
      />

      {/* Preview Window Area with 3D perspective for Motion One animations */}
      <div className="relative flex h-full w-full p-8" style={{ perspective: "1000px" }}>
        {/* Browser Frame - kept mounted even when minimized to preserve windowRef */}
        {showBrowserFrame && (
          <div
            ref={windowRef}
            className="h-full w-full"
            style={{
              visibility:
                (isMinimized || isClosed) && animationState === "idle" ? "hidden" : "visible",
              pointerEvents:
                (isMinimized || isClosed) && animationState === "idle" ? "none" : "auto",
            }}
          >
            <BrowserFrame
              url={url}
              title={title}
              className="h-full"
              windowState={windowState}
              onClose={onClose}
              onMinimize={onMinimize}
              onMaximize={onMaximize}
            >
              {children}
            </BrowserFrame>
          </div>
        )}

        {/* Closed State - Reopen Button */}
        {showReopenButton && (
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            <PreviewReopenButton onReopen={onRestore} label={reopenLabel} />
          </div>
        )}

        {/* Minimized Dock */}
        <PreviewDock isVisible={showDock} onRestore={onRestore} title={title} />
      </div>
    </div>
  )
}
