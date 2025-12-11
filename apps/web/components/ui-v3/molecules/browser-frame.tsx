import { useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"

export type PreviewWindowState = "normal" | "minimized" | "closed" | "fullscreen"

interface BrowserFrameProps {
  readonly url?: string
  readonly title?: string
  readonly children: React.ReactNode
  readonly className?: string
  readonly windowState?: PreviewWindowState
  readonly onClose?: () => void
  readonly onMinimize?: () => void
  readonly onMaximize?: () => void
}

export function BrowserFrame({
  url = "yourcompany.com/careers/apply",
  title = "Job Application",
  children,
  className,
  windowState = "normal",
  onClose,
  onMinimize,
  onMaximize,
}: BrowserFrameProps) {
  const t = useTranslations()
  const [isTrafficLightHovered, setIsTrafficLightHovered] = useState(false)

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-sm",
        "border border-gray-300/60 shadow-2xl",
        "bg-white",
        // Animation classes are now passed via className prop from parent
        className
      )}
    >
      {/* Title bar with traffic lights */}
      <div className="flex items-center gap-2 border-b border-gray-200 bg-gradient-to-b from-gray-100 to-gray-50 px-4 py-2.5">
        {/* Traffic lights - interactive */}
        <div
          className="flex items-center gap-2"
          onMouseEnter={() => setIsTrafficLightHovered(true)}
          onMouseLeave={() => setIsTrafficLightHovered(false)}
        >
          {/* Close button (red) */}
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            aria-label={t("browserFrame.closeWindow")}
            className={cn(
              // Override Button defaults: size, padding, border-radius, gap
              "h-3 min-h-0 w-3 min-w-0 gap-0 rounded-full p-0",
              // Custom traffic light styles
              "relative flex items-center justify-center bg-[#FF5F57] shadow-sm",
              "transition-all duration-100",
              onClose && "cursor-pointer hover:bg-[#FF3B30] active:bg-[#E5352D]"
            )}
            disabled={!onClose}
          >
            {isTrafficLightHovered && onClose && (
              <svg className="h-2 w-2 text-[#4D0000]" viewBox="0 0 12 12" fill="currentColor">
                <path
                  d="M3.5 3.5l5 5M8.5 3.5l-5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            )}
          </Button>

          {/* Minimize button (yellow) */}
          <Button
            type="button"
            variant="ghost"
            onClick={onMinimize}
            aria-label={t("browserFrame.minimizeWindow")}
            className={cn(
              // Override Button defaults: size, padding, border-radius, gap
              "h-3 min-h-0 w-3 min-w-0 gap-0 rounded-full p-0",
              // Custom traffic light styles
              "relative flex items-center justify-center bg-[#FFBD2E] shadow-sm",
              "transition-all duration-100",
              onMinimize && "cursor-pointer hover:bg-[#F5A623] active:bg-[#E09620]"
            )}
            disabled={!onMinimize}
          >
            {isTrafficLightHovered && onMinimize && (
              <svg className="h-2 w-2 text-[#995700]" viewBox="0 0 12 12" fill="currentColor">
                <path
                  d="M2.5 6h7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            )}
          </Button>

          {/* Maximize button (green) */}
          <Button
            type="button"
            variant="ghost"
            onClick={onMaximize}
            aria-label={
              windowState === "fullscreen"
                ? t("browserFrame.restoreWindow")
                : t("browserFrame.maximizeWindow")
            }
            className={cn(
              // Override Button defaults: size, padding, border-radius, gap
              "h-3 min-h-0 w-3 min-w-0 gap-0 rounded-full p-0",
              // Custom traffic light styles
              "relative flex items-center justify-center bg-[#28CA41] shadow-sm",
              "transition-all duration-100",
              onMaximize && "cursor-pointer hover:bg-[#24B33A] active:bg-[#1FA033]"
            )}
            disabled={!onMaximize}
          >
            {isTrafficLightHovered && onMaximize && (
              <svg className="h-2 w-2 text-[#006500]" viewBox="0 0 12 12" fill="currentColor">
                {windowState === "fullscreen" ? (
                  // Restore icon (diagonal arrows pointing inward)
                  <path
                    d="M3 3l2.5 2.5M9 9l-2.5-2.5M3 9l2.5-2.5M9 3l-2.5 2.5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                ) : (
                  // Fullscreen icon (diagonal arrows pointing outward)
                  <path
                    d="M2 2l3 3M10 10l-3-3M2 10l3-3M10 2l-3 3"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}
              </svg>
            )}
          </Button>
        </div>

        {/* Tab / Title - centered */}
        <div className="flex flex-1 justify-center">
          <div className="flex items-center gap-2 rounded-sm border border-gray-200/50 bg-white/60 px-4 py-1">
            <svg
              className="h-3.5 w-3.5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
              />
            </svg>
            <span className="max-w-[200px] truncate text-xs font-medium text-gray-600">
              {title}
            </span>
          </div>
        </div>

        {/* Spacer for symmetry */}
        <div className="w-[52px]" />
      </div>

      {/* Address bar */}
      <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50/80 px-3 py-2">
        {/* Navigation buttons */}
        <div className="flex items-center gap-0.5 text-gray-400">
          <Button
            variant="ghost"
            className="h-auto rounded-sm p-1.5 transition-colors hover:bg-gray-200/60"
            tabIndex={-1}
            aria-label={t("browserFrame.navigateBack")}
            disabled
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Button>
          <Button
            variant="ghost"
            className="h-auto rounded-sm p-1.5 transition-colors hover:bg-gray-200/60"
            tabIndex={-1}
            aria-label={t("browserFrame.navigateForward")}
            disabled
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
          <Button
            variant="ghost"
            className="h-auto rounded-sm p-1.5 transition-colors hover:bg-gray-200/60"
            tabIndex={-1}
            aria-label={t("browserFrame.refreshPage")}
            disabled
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </Button>
        </div>

        {/* URL bar */}
        <div className="flex flex-1 items-center gap-2 rounded-sm border border-gray-200 bg-white px-3 py-1.5 shadow-sm">
          {/* Lock icon */}
          <svg
            className="h-3.5 w-3.5 flex-shrink-0 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span className="truncate text-sm text-gray-500">{url}</span>
        </div>

        {/* Right side buttons */}
        <div className="flex items-center gap-0.5 text-gray-400">
          <Button
            variant="ghost"
            className="h-auto rounded-sm p-1.5 transition-colors hover:bg-gray-200/60"
            tabIndex={-1}
            aria-label={t("browserFrame.share")}
            disabled
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
          </Button>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-hidden bg-white">{children}</div>
    </div>
  )
}
