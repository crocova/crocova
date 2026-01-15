"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { HeaderDivider } from "../../atoms/header-divider"
import { Heading } from "../../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon } from "../../atoms/icons"
import { EditorStatusBadge } from "../../molecules/editor-status-badge"
import { JobPostingVersionHistoryPopover } from "../../molecules/job-posting-version-history-popover"
import { VersionHistoryPopover } from "../../molecules/version-history-popover"
import type { ButtonAction, EditorHeaderProps, LinkAction } from "./types"

// Copy icon component
function CopyIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
      />
    </svg>
  )
}

// External link icon component
function ExternalLinkIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  )
}

// History icon component (clock)
function HistoryIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

// Link action button component
function LinkActionButton({
  action,
  icon,
}: {
  readonly action: LinkAction
  readonly icon: React.ReactNode
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      onClick={action.onClick}
      disabled={action.disabled}
      className={cn(
        "gap-1",
        action.disabled
          ? "cursor-not-allowed text-gray-400 opacity-50"
          : "text-gray-600 hover:text-gray-900"
      )}
      title={action.title}
    >
      {icon}
      {action.label}
    </Button>
  )
}

// Action button component
function ActionButton({ action }: { readonly action: ButtonAction }) {
  const isLoading = action.isLoading ?? false
  const displayLabel = isLoading && action.loadingLabel ? action.loadingLabel : action.label

  return (
    <Button
      type="button"
      variant={action.variant ?? "default"}
      size="xs"
      onClick={action.onClick}
      disabled={action.disabled || isLoading}
      className={cn(action.showChevron && "gap-0.5", action.className)}
    >
      {displayLabel}
      {action.showChevron && <ChevronRightIcon size="xs" />}
    </Button>
  )
}

export function EditorHeader({
  title,
  subtitle,
  onBack,
  status,
  versionHistoryConfig,
  copyLinkAction,
  openLinkAction,
  cancelAction,
  dangerAction,
  saveAction,
  primaryAction,
  headingSize = "lg",
  className,
}: EditorHeaderProps) {
  // Check if we have any link actions
  const hasLinkActions = copyLinkAction || openLinkAction

  // Version history popover state
  const [isHistoryOpen, setIsHistoryOpen] = React.useState(false)
  const historyButtonRef = React.useRef<HTMLButtonElement>(null)

  return (
    <div className={cn("sticky top-0 z-10 border-b border-gray-200 bg-white", className)}>
      <div className="px-6 py-2.5">
        <div className="flex items-center justify-between">
          {/* Left: Title Section */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {onBack && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={onBack}
                className="shrink-0 text-gray-500 hover:text-gray-900"
              >
                <ChevronLeftIcon size="sm" />
              </Button>
            )}
            <div className="min-w-0">
              <Heading level={1} size={headingSize}>
                {title}
              </Heading>
              {subtitle && <p className="truncate text-xs text-gray-500">{subtitle}</p>}
            </div>
          </div>

          {/* Right: Actions (in consistent order) */}
          <div className="flex shrink-0 items-center gap-1.5">
            {/* 1. Status Badge + Version History */}
            {status && (
              <>
                <EditorStatusBadge config={status.config} />
                {versionHistoryConfig && (
                  <>
                    <Button
                      ref={historyButtonRef}
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                      className={cn(
                        "gap-1",
                        isHistoryOpen
                          ? "bg-gray-100 text-gray-900"
                          : "text-gray-600 hover:text-gray-900"
                      )}
                      title={versionHistoryConfig.title}
                    >
                      <HistoryIcon />
                      {versionHistoryConfig.label}
                    </Button>
                    {versionHistoryConfig.jobPostingId ? (
                      <JobPostingVersionHistoryPopover
                        isOpen={isHistoryOpen}
                        onClose={() => setIsHistoryOpen(false)}
                        organizationId={versionHistoryConfig.organizationId}
                        jobPostingId={versionHistoryConfig.jobPostingId}
                        onRestore={versionHistoryConfig.onRestore}
                        anchorRef={historyButtonRef}
                      />
                    ) : (
                      <VersionHistoryPopover
                        isOpen={isHistoryOpen}
                        onClose={() => setIsHistoryOpen(false)}
                        organizationId={versionHistoryConfig.organizationId}
                        onRestore={versionHistoryConfig.onRestore}
                        anchorRef={historyButtonRef}
                      />
                    )}
                  </>
                )}
                <HeaderDivider />
              </>
            )}

            {/* 2. Link Actions (Copy Link, Open Link) */}
            {copyLinkAction && <LinkActionButton action={copyLinkAction} icon={<CopyIcon />} />}
            {openLinkAction && (
              <LinkActionButton action={openLinkAction} icon={<ExternalLinkIcon />} />
            )}

            {/* Divider after link actions */}
            {hasLinkActions && <HeaderDivider />}

            {/* 3. Cancel Action */}
            <ActionButton action={cancelAction} />

            {/* 4. Danger Action (Close Position, Archive, Pause) */}
            {dangerAction && <ActionButton action={dangerAction} />}

            {/* 5. Save Action */}
            {saveAction && <ActionButton action={saveAction} />}

            {/* 6. Primary Action (Publish, Activate, Republish, Restore) */}
            {primaryAction && <ActionButton action={primaryAction} />}
          </div>
        </div>
      </div>
    </div>
  )
}

// Re-export types and sub-components for convenience
export * from "./types"
export * from "./status-configs"
export { EditorStatusBadge } from "../../molecules/editor-status-badge"
export { HeaderDivider } from "../../atoms/header-divider"
