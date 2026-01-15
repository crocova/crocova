"use client"

import * as React from "react"

import { formatDistanceToNow } from "date-fns"

import { useNotificationContext } from "@/contexts/notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  JobPostingVersionChangeType,
  JobPostingVersionListItem,
} from "@/types/job-posting-version"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ConfirmationModal } from "./confirmation-modal"

// Restore icon (circular arrow)
function RestoreIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={cn("h-4 w-4", className)} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  )
}

// Clock icon for empty state
function ClockIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={cn("h-8 w-8", className)} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

// Get translated change type label
function getChangeTypeLabel(
  t: (key: string) => string,
  changeType: JobPostingVersionChangeType
): string {
  const keyMap: Record<JobPostingVersionChangeType, string> = {
    UPDATE: "jobPostings.versionHistory.changeTypes.update",
    PUBLISH: "jobPostings.versionHistory.changeTypes.publish",
    CLOSE: "jobPostings.versionHistory.changeTypes.close",
    DRAFT: "jobPostings.versionHistory.changeTypes.draft",
  }
  return t(keyMap[changeType])
}

export interface JobPostingVersionHistoryPopoverProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly organizationId: string
  readonly jobPostingId: string
  readonly onRestore?: () => void
  readonly anchorRef: React.RefObject<HTMLElement | null>
}

export function JobPostingVersionHistoryPopover({
  isOpen,
  onClose,
  organizationId,
  jobPostingId,
  onRestore,
  anchorRef,
}: JobPostingVersionHistoryPopoverProps) {
  const t = useTranslations()
  const { showNotification } = useNotificationContext()
  const popoverRef = React.useRef<HTMLDivElement>(null)
  const [versions, setVersions] = React.useState<JobPostingVersionListItem[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [restoreVersion, setRestoreVersion] = React.useState<JobPostingVersionListItem | null>(null)
  const [isRestoring, setIsRestoring] = React.useState(false)
  const [position, setPosition] = React.useState({ top: 0, right: 0 })

  // Reset restore selection when popover opens (prevents stale modal)
  React.useEffect(() => {
    if (isOpen) {
      setRestoreVersion(null)
    }
  }, [isOpen])

  // Calculate position based on anchor element
  React.useEffect(() => {
    if (isOpen && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect()
      setPosition({
        top: rect.bottom + 4,
        right: window.innerWidth - rect.right,
      })
    }
  }, [isOpen, anchorRef])

  // Fetch versions when popover opens
  React.useEffect(() => {
    if (isOpen && organizationId && jobPostingId) {
      fetchVersions()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, organizationId, jobPostingId])

  // Handle click outside
  React.useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose()
      }
    }

    // Delay to prevent immediate close on the same click that opened it
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside)
    }, 0)

    return () => {
      clearTimeout(timer)
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen, onClose, anchorRef])

  // Handle escape key
  React.useEffect(() => {
    if (!isOpen) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        onClose()
      }
    }

    document.addEventListener("keydown", handleEscape, true)
    return () => document.removeEventListener("keydown", handleEscape, true)
  }, [isOpen, onClose])

  const fetchVersions = async () => {
    setIsLoading(true)
    try {
      const data = await apiClient.getJobPostingVersions(organizationId, jobPostingId)
      setVersions(data)
    } catch (error) {
      console.error("Failed to fetch versions:", error)
      showNotification("error", t("jobPostings.versionHistory.loadFailed"))
    } finally {
      setIsLoading(false)
    }
  }

  const handleRestore = async () => {
    if (!restoreVersion) return

    setIsRestoring(true)
    try {
      await apiClient.restoreJobPostingVersion(organizationId, jobPostingId, restoreVersion.id)
      showNotification("success", t("jobPostings.versionHistory.restored"))
      setRestoreVersion(null)
      onClose()
      onRestore?.()
    } catch (error) {
      console.error("Failed to restore version:", error)
      showNotification("error", t("jobPostings.versionHistory.restoreFailed"))
    } finally {
      setIsRestoring(false)
    }
  }

  if (!isOpen) return null

  // Render versions content based on loading/data state
  function renderVersionsContent() {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
        </div>
      )
    }

    if (versions.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center px-4 py-12">
          <ClockIcon className="mb-3 text-gray-300" />
          <p className="text-sm text-gray-500">{t("jobPostings.versionHistory.noVersions")}</p>
        </div>
      )
    }

    return (
      <div className="divide-y divide-gray-100">
        {versions.map((version, index) => (
          <div key={version.id} className="px-4 py-3 transition-colors hover:bg-gray-50/50">
            {/* Row 1: Version number + badge/restore */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-900">
                {t("jobPostings.versionHistory.version")} {version.versionNumber}
              </span>
              {index === 0 ? (
                <Badge variant="info" size="sm">
                  {t("jobPostings.versionHistory.current")}
                </Badge>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setRestoreVersion(version)}
                  className="h-7 gap-1.5 rounded-md px-2 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                >
                  <RestoreIcon className="h-3.5 w-3.5" />
                  {t("jobPostings.versionHistory.restore")}
                </Button>
              )}
            </div>

            {/* Row 2: Change type + time */}
            <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
              <span className="font-medium">{getChangeTypeLabel(t, version.changeType)}</span>
              <span className="text-gray-300">·</span>
              <span>{formatDistanceToNow(new Date(version.createdAt), { addSuffix: true })}</span>
            </div>

            {/* Row 3: User name */}
            {version.userName && (
              <div className="mt-1 text-xs text-gray-400">
                {t("jobPostings.versionHistory.by")} {version.userName}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      <div
        ref={popoverRef}
        style={{ top: position.top, right: position.right }}
        className="fixed z-50 w-[340px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-4 py-3">
          <Heading level={3} size="sm" className="font-semibold text-gray-900">
            {t("jobPostings.versionHistory.title")}
          </Heading>
        </div>

        {/* Content */}
        <div className="max-h-[360px] overflow-y-auto">{renderVersionsContent()}</div>

        {/* Footer */}
        <div className="border-t border-gray-100 bg-gray-50/50 px-4 py-2.5">
          <p className="text-center text-xs text-gray-400">
            {t("jobPostings.versionHistory.description")}
          </p>
        </div>
      </div>

      {/* Restore Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!restoreVersion}
        onClose={() => setRestoreVersion(null)}
        onConfirm={handleRestore}
        title={t("jobPostings.versionHistory.restoreConfirm.title")}
        message={t("jobPostings.versionHistory.restoreConfirm.message")}
        confirmLabel={t("jobPostings.versionHistory.restore")}
        variant="info"
        isLoading={isRestoring}
      />
    </>
  )
}
