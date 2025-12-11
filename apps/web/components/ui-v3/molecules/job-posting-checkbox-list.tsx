"use client"

import * as React from "react"

import type { JobPostingSummaryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { SkeletonBox } from "./loading-skeleton"

type JobPostingStatus = "PUBLISHED" | "DRAFT" | "CLOSED"

interface JobPostingCheckboxListProps {
  readonly jobPostings: JobPostingSummaryDto[]
  readonly selectedIds: string[]
  readonly onChange: (ids: string[]) => void
  readonly isLoading?: boolean
  readonly error?: boolean
}

interface GroupedJobPostings {
  PUBLISHED: JobPostingSummaryDto[]
  DRAFT: JobPostingSummaryDto[]
  CLOSED: JobPostingSummaryDto[]
}

const STATUS_ORDER: JobPostingStatus[] = ["PUBLISHED", "DRAFT", "CLOSED"]

const STATUS_STYLES: Record<JobPostingStatus, { header: string; badge: string; dot: string }> = {
  PUBLISHED: {
    header: "text-green-700",
    badge: "bg-green-100 text-green-700",
    dot: "bg-green-500",
  },
  DRAFT: {
    header: "text-amber-700",
    badge: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  CLOSED: {
    header: "text-gray-500",
    badge: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
}

// Loading skeleton for individual items
function JobPostingItemSkeleton() {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <SkeletonBox className="h-5 w-5 rounded" />
      <div className="flex-1 space-y-1.5">
        <SkeletonBox className="h-4 w-3/4" />
        <SkeletonBox className="h-3 w-1/2" />
      </div>
      <SkeletonBox className="h-5 w-16 rounded-full" />
    </div>
  )
}

// Individual job posting item
interface JobPostingItemProps {
  readonly jobPosting: JobPostingSummaryDto
  readonly isSelected: boolean
  readonly onToggle: () => void
  readonly t: ReturnType<typeof useTranslations>
}

const JobPostingItem = React.memo(function JobPostingItem({
  jobPosting,
  isSelected,
  onToggle,
  t,
}: JobPostingItemProps) {
  const styles = STATUS_STYLES[jobPosting.status as JobPostingStatus]
  const checkboxId = `job-posting-${jobPosting.id}`

  return (
    <Label
      htmlFor={checkboxId}
      className={cn(
        "flex w-full cursor-pointer items-center justify-start gap-3 rounded-sm border border-transparent px-3 py-2.5 text-left transition-colors",
        "hover:bg-gray-50",
        isSelected &&
          "border-purple-200 bg-purple-50/70 ring-1 ring-purple-100 hover:bg-purple-50/70"
      )}
    >
      <Checkbox
        id={checkboxId}
        checked={isSelected}
        onCheckedChange={onToggle}
        aria-label={jobPosting.title}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">{jobPosting.title}</p>
        <p className="truncate text-xs text-gray-500">
          {jobPosting.department?.name || t("journeys.trigger.noDepartment")}
        </p>
      </div>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs",
          styles.badge
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot)} />
        {jobPosting.status.charAt(0) + jobPosting.status.slice(1).toLowerCase()}
      </span>
    </Label>
  )
})

// Collapsible group header
interface GroupHeaderProps {
  readonly status: JobPostingStatus
  readonly count: number
  readonly isExpanded: boolean
  readonly onToggle: () => void
  readonly t: ReturnType<typeof useTranslations>
}

function GroupHeader({ status, count, isExpanded, onToggle, t }: GroupHeaderProps) {
  const styles = STATUS_STYLES[status]
  const labels: Record<JobPostingStatus, string> = {
    PUBLISHED: t("journeys.trigger.publishedGroup"),
    DRAFT: t("journeys.trigger.draftGroup"),
    CLOSED: t("journeys.trigger.closedGroup"),
  }

  return (
    <Button
      variant="ghost"
      onClick={onToggle}
      aria-expanded={isExpanded}
      className={cn(
        "flex h-auto w-full items-center justify-between rounded-none px-3 py-2 font-normal",
        "hover:bg-gray-50",
        status === "CLOSED" && !isExpanded && "opacity-60"
      )}
    >
      <span className={cn("text-xs font-semibold tracking-wider uppercase", styles.header)}>
        {labels[status]} ({count})
      </span>
      {isExpanded ? (
        <ChevronUpIcon size="xs" className="text-gray-400" />
      ) : (
        <ChevronDownIcon size="xs" className="text-gray-400" />
      )}
    </Button>
  )
}

export function JobPostingCheckboxList({
  jobPostings,
  selectedIds,
  onChange,
  isLoading = false,
  error = false,
}: JobPostingCheckboxListProps) {
  const t = useTranslations()
  const [searchTerm, setSearchTerm] = React.useState("")
  const [expandedGroups, setExpandedGroups] = React.useState<Record<JobPostingStatus, boolean>>({
    PUBLISHED: true,
    DRAFT: true,
    CLOSED: false,
  })

  // Filter job postings by search term
  const filteredPostings = React.useMemo(() => {
    if (!searchTerm.trim()) return jobPostings
    const term = searchTerm.toLowerCase()
    return jobPostings.filter(
      (jp) =>
        jp.title.toLowerCase().includes(term) || jp.department?.name?.toLowerCase().includes(term)
    )
  }, [jobPostings, searchTerm])

  // Group filtered postings by status
  const groupedPostings = React.useMemo((): GroupedJobPostings => {
    const groups: GroupedJobPostings = { PUBLISHED: [], DRAFT: [], CLOSED: [] }
    filteredPostings.forEach((jp) => {
      const status = jp.status as JobPostingStatus
      if (groups[status]) {
        groups[status].push(jp)
      }
    })
    return groups
  }, [filteredPostings])

  // Selection helpers
  const selectedSet = React.useMemo(() => new Set(selectedIds), [selectedIds])
  const totalCount = filteredPostings.length
  const selectedCount = selectedIds.length
  const publishedIds = React.useMemo(
    () => groupedPostings.PUBLISHED.map((jp) => jp.id),
    [groupedPostings]
  )

  // Handlers
  const handleToggle = React.useCallback(
    (id: string) => {
      if (selectedSet.has(id)) {
        onChange(selectedIds.filter((i) => i !== id))
      } else {
        onChange([...selectedIds, id])
      }
    },
    [selectedIds, selectedSet, onChange]
  )

  const handleSelectAllPublished = React.useCallback(() => {
    const newIds = new Set(selectedIds)
    publishedIds.forEach((id) => newIds.add(id))
    onChange(Array.from(newIds))
  }, [selectedIds, publishedIds, onChange])

  const handleClearSelection = React.useCallback(() => {
    onChange([])
  }, [onChange])

  const toggleGroup = React.useCallback((status: JobPostingStatus) => {
    setExpandedGroups((prev) => ({ ...prev, [status]: !prev[status] }))
  }, [])

  // Loading state
  if (isLoading) {
    return (
      <div className={cn("rounded-xl bg-gray-50/50", error && "ring-1 ring-red-300")}>
        <div className="space-y-1 p-2">
          <SkeletonBox className="mx-2 h-10 rounded-lg" />
          <div className="divide-y divide-gray-100">
            {[1, 2, 3, 4].map((i) => (
              <JobPostingItemSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Empty state
  if (jobPostings.length === 0) {
    return (
      <div
        className={cn(
          "rounded-xl bg-gray-50/50 px-6 py-8 text-center",
          error && "ring-1 ring-red-300"
        )}
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
          <SearchIcon size="md" className="text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-600">{t("journeys.trigger.noJobPostings")}</p>
        <p className="mt-1 text-xs text-gray-500">{t("journeys.trigger.createJobPostingFirst")}</p>
      </div>
    )
  }

  return (
    <div className={cn("rounded-xl bg-gray-50/50", error && "ring-1 ring-red-300")}>
      {/* Search bar */}
      <div className="sticky top-0 z-10 rounded-t-xl bg-gray-50/50 p-2">
        <div className="relative">
          <SearchIcon
            size="sm"
            className="absolute top-1/2 left-3 z-10 -translate-y-1/2 text-gray-400"
          />
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("journeys.trigger.searchJobPostings")}
            className="h-10 rounded-lg border-gray-200 bg-gray-50 pr-9 pl-10 text-sm focus:bg-white"
          />
          {searchTerm && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchTerm("")}
              className="absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2 p-0 text-gray-400 hover:text-gray-600"
              aria-label={t("common.clear")}
            >
              <CloseIcon size="xs" />
            </Button>
          )}
        </div>
      </div>

      {/* Bulk actions bar */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSelectAllPublished}
            disabled={publishedIds.length === 0}
            className="h-auto p-0 text-sm font-medium text-purple-600 hover:bg-transparent hover:text-purple-700 hover:underline disabled:text-gray-400 disabled:no-underline"
          >
            {t("journeys.trigger.selectAllPublished")}
          </Button>
          <span className="text-gray-300">|</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearSelection}
            disabled={selectedCount === 0}
            className="h-auto p-0 text-sm font-medium text-gray-500 hover:bg-transparent hover:text-gray-700 hover:underline disabled:text-gray-400 disabled:no-underline"
          >
            {t("journeys.trigger.clearSelection")}
            {selectedCount > 0 && ` (${selectedCount})`}
          </Button>
        </div>
        <span
          className={cn(
            "text-sm",
            selectedCount === totalCount && totalCount > 0
              ? "font-medium text-purple-600"
              : "text-gray-500"
          )}
          aria-live="polite"
        >
          {t("journeys.trigger.selectedCount", { count: selectedCount, total: totalCount })}
        </span>
      </div>

      {/* No search results */}
      {filteredPostings.length === 0 && searchTerm && (
        <div className="px-6 py-8 text-center">
          <p className="text-sm font-medium text-gray-600">
            {t("journeys.trigger.noSearchResults")}
          </p>
          <p className="mt-1 text-xs text-gray-500">{t("journeys.trigger.adjustSearch")}</p>
        </div>
      )}

      {/* Grouped list */}
      {filteredPostings.length > 0 && (
        <div className="max-h-80 overflow-y-auto">
          {STATUS_ORDER.map((status) => {
            const items = groupedPostings[status]
            if (items.length === 0) return null

            return (
              <div key={status}>
                <GroupHeader
                  status={status}
                  count={items.length}
                  isExpanded={expandedGroups[status]}
                  onToggle={() => toggleGroup(status)}
                  t={t}
                />
                {expandedGroups[status] && (
                  <div className="divide-y divide-gray-50">
                    {items.map((jp) => (
                      <JobPostingItem
                        key={jp.id}
                        jobPosting={jp}
                        isSelected={selectedSet.has(jp.id)}
                        onToggle={() => handleToggle(jp.id)}
                        t={t}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
