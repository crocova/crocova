"use client"

import { useSidebar } from "@/contexts/sidebar"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { HeaderDivider } from "../../atoms/header-divider"
import { Heading } from "../../atoms/heading"
import { ChevronRightIcon } from "../../atoms/icons"
import { EditorStatusBadge } from "../../molecules/editor-status-badge"
import { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from "../sidebar"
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
      size="sm"
      onClick={action.onClick}
      disabled={action.disabled}
      className={cn(
        "gap-1.5",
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
      size="sm"
      onClick={action.onClick}
      disabled={action.disabled || isLoading}
      className={cn(action.showChevron && "gap-1", action.className)}
    >
      {displayLabel}
      {action.showChevron && <ChevronRightIcon size="sm" />}
    </Button>
  )
}

export function EditorHeader({
  title,
  subtitle,
  status,
  copyLinkAction,
  openLinkAction,
  cancelAction,
  dangerAction,
  saveAction,
  primaryAction,
  sidebarAware = false,
  headingSize = "xl",
  className,
}: EditorHeaderProps) {
  const { collapsed: sidebarCollapsed } = useSidebar()

  // Calculate sidebar width for positioning
  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH

  // Calculate sidebar-aware styles
  const positionStyles = sidebarAware
    ? {
        marginLeft: -sidebarWidth,
        paddingLeft: sidebarWidth + 24,
      }
    : undefined

  // Check if we have any link actions
  const hasLinkActions = copyLinkAction || openLinkAction

  return (
    <div
      className={cn(
        "sticky top-0 z-10 border-b border-gray-200 bg-white",
        sidebarAware && "transition-all duration-300",
        className
      )}
      style={positionStyles}
    >
      <div className={cn(sidebarAware ? "px-4 py-4 sm:px-6 lg:px-8" : "px-6 py-4")}>
        <div className="flex items-start justify-between">
          {/* Left: Title Section */}
          <div>
            <Heading level={1} size={headingSize}>
              {title}
            </Heading>
            {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
          </div>

          {/* Right: Actions (in consistent order) */}
          <div className="flex items-center gap-2">
            {/* 1. Status Badge */}
            {status && (
              <>
                <EditorStatusBadge config={status.config} />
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
