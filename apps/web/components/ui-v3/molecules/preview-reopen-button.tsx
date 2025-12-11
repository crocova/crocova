import { Button } from "../atoms/button"

export interface PreviewReopenButtonProps {
  readonly onReopen: () => void
  readonly label: string
}

/**
 * Button to reopen a closed preview window.
 * Shows a mini window thumbnail with expand icon.
 *
 * Features:
 * - Mini macOS window thumbnail with traffic lights
 * - Expand icon in center
 * - Text label below
 * - Glassmorphism styling with backdrop blur
 *
 * @param onReopen - Callback to reopen the preview window
 * @param label - Button text label (e.g., "Open Preview")
 *
 * @example
 * ```tsx
 * {previewWindowState === "closed" && (
 *   <div className="flex h-full items-center justify-center">
 *     <PreviewReopenButton
 *       onReopen={handleWindowRestore}
 *       label="Open Preview"
 *     />
 *   </div>
 * )}
 * ```
 */
export function PreviewReopenButton({ onReopen, label }: PreviewReopenButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onReopen}
      className="flex h-auto flex-col items-center gap-3 rounded-sm border border-white/30 bg-white/20 px-8 py-6 shadow-xl backdrop-blur-xl transition-all hover:bg-white/30"
    >
      {/* Mini window thumbnail */}
      <div className="flex h-16 w-20 flex-col overflow-hidden rounded-sm border border-gray-200 bg-white shadow-md">
        {/* Traffic lights */}
        <div className="flex items-center gap-1 bg-gray-100 px-2 py-1">
          <div className="h-1.5 w-1.5 rounded-full bg-[#FF5F57]" />
          <div className="h-1.5 w-1.5 rounded-full bg-[#FFBD2E]" />
          <div className="h-1.5 w-1.5 rounded-full bg-[#28CA41]" />
        </div>

        {/* Expand icon */}
        <div className="flex flex-1 items-center justify-center">
          <svg
            className="h-5 w-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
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

      {/* Label */}
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </Button>
  )
}
