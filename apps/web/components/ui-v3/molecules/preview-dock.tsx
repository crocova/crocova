import { Button } from "../atoms/button"

export interface PreviewDockProps {
  readonly isVisible: boolean
  readonly onRestore: () => void
  readonly title: string
  readonly icon?: React.ReactNode
}

/**
 * macOS-style dock for minimized preview windows.
 * Shows a mini window thumbnail with tooltip.
 *
 * Features:
 * - Mini window thumbnail with traffic lights
 * - Bounce indicator dot at bottom
 * - Tooltip showing title on hover
 * - Glassmorphism styling with backdrop blur
 * - Positioned at bottom center of preview area
 *
 * @param isVisible - Whether the dock should be shown
 * @param onRestore - Callback to restore the window
 * @param title - Tooltip text showing window title
 * @param icon - Optional icon to show in thumbnail (future extension)
 *
 * @example
 * ```tsx
 * <PreviewDock
 *   isVisible={previewWindowState === "minimized"}
 *   onRestore={handleWindowRestore}
 *   title="Job Application"
 * />
 * ```
 */
export function PreviewDock({ isVisible, onRestore, title }: PreviewDockProps) {
  if (!isVisible) return null

  return (
    <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
      <div className="flex items-end gap-2 rounded-sm border border-white/30 bg-white/20 p-2 shadow-xl backdrop-blur-xl">
        <Button
          type="button"
          variant="ghost"
          onClick={onRestore}
          className="group relative h-auto min-h-0 rounded-none p-0 transition-transform hover:scale-105 hover:bg-transparent active:bg-transparent"
        >
          {/* Mini preview thumbnail */}
          <div className="flex h-12 w-16 flex-col overflow-hidden rounded-sm border border-gray-200 bg-white shadow-md">
            {/* Mini title bar with traffic lights */}
            <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5">
              <div className="h-1 w-1 rounded-full bg-[#FF5F57]" />
              <div className="h-1 w-1 rounded-full bg-[#FFBD2E]" />
              <div className="h-1 w-1 rounded-full bg-[#28CA41]" />
            </div>

            {/* Mini content placeholder */}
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
