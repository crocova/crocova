"use client"

import * as React from "react"

import type { JobPostingSummaryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Radio } from "../atoms/radio"
import { SkeletonBox } from "./loading-skeleton"

type JobPostingStatus = "PUBLISHED" | "DRAFT" | "CLOSED"

interface JobPostingRadioListProps {
  readonly jobPostings: JobPostingSummaryDto[]
  readonly selectedId: string | undefined
  readonly onChange: (id: string | undefined) => void
  readonly isLoading?: boolean
  readonly error?: boolean
  readonly currentJourneyId?: string // To allow selecting this journey's own linked job posting in edit mode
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
      <SkeletonBox className="h-5 w-5 rounded-full" />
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
  readonly isDisabled: boolean
  readonly linkedJourneyName?: string
  readonly onSelect: () => void
  readonly t: ReturnType<typeof useTranslations>
}

const JobPostingItem = React.memo(function JobPostingItem({
  jobPosting,
  isSelected,
  isDisabled,
  linkedJourneyName,
  onSelect,
  t,
}: JobPostingItemProps) {
  const styles = STATUS_STYLES[jobPosting.status as JobPostingStatus]
  const radioId = `job-posting-${jobPosting.id}`

  // Tooltip for disabled items
  const tooltipText =
    isDisabled && linkedJourneyName
      ? t("journeys.trigger.alreadyLinkedTooltip", { journeyName: linkedJourneyName })
      : undefined

  return (
    <Label
      htmlFor={radioId}
      title={tooltipText}
      className={cn(
        "flex w-full items-center justify-start gap-3 rounded-sm border border-transparent px-3 py-2.5 text-left transition-colors",
        // Normal state
        !isDisabled && "cursor-pointer hover:bg-gray-50",
        // Selected state
        isSelected &&
          "border-purple-200 bg-purple-50/70 ring-1 ring-purple-100 hover:bg-purple-50/70",
        // Disabled state - subtle, not washed out
        isDisabled && "cursor-not-allowed"
      )}
    >
      <Radio
        id={radioId}
        name="job-posting-selection"
        checked={isSelected}
        disabled={isDisabled}
        onCheckedChange={isDisabled ? undefined : onSelect}
        aria-label={jobPosting.title}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-medium",
            isDisabled ? "text-gray-500" : "text-gray-900"
          )}
        >
          {jobPosting.title}
        </p>
        <p className={cn("truncate text-xs", isDisabled ? "text-gray-400" : "text-gray-500")}>
          {jobPosting.department?.name || t("journeys.trigger.noDepartment")}
        </p>
        {/* Show linked journey name for disabled items */}
        {isDisabled && linkedJourneyName && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-amber-600">
            <svg className="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4.715 6.542 3.343 7.914a3 3 0 1 0 4.243 4.243l1.828-1.829A3 3 0 0 0 8.586 5.5L8 6.086a1.002 1.002 0 0 0-.154.199 2 2 0 0 1 .861 3.337L6.88 11.45a2 2 0 1 1-2.83-2.83l.793-.792a4.018 4.018 0 0 1-.128-1.287z" />
              <path d="M6.586 4.672A3 3 0 0 0 7.414 9.5l.775-.776a2 2 0 0 1-.896-3.346L9.12 3.55a2 2 0 1 1 2.83 2.83l-.793.792c.112.42.155.855.128 1.287l1.372-1.372a3 3 0 1 0-4.243-4.243L6.586 4.672z" />
            </svg>
            {t("journeys.trigger.linkedToJourney", { journeyName: linkedJourneyName })}
          </p>
        )}
      </div>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs",
          styles.badge,
          isDisabled && "opacity-70"
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot, isDisabled && "opacity-70")} />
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

export function JobPostingRadioList({
  jobPostings,
  selectedId,
  onChange,
  isLoading = false,
  error = false,
  currentJourneyId,
}: JobPostingRadioListProps) {
  const t = useTranslations()

  // Helper to check if a job posting is linked to another journey
  const isLinkedToOtherJourney = React.useCallback(
    (jp: JobPostingSummaryDto) => {
      // Has a journey AND it's not the current journey we're editing
      return !!(jp.journey && jp.journey.id !== currentJourneyId)
    },
    [currentJourneyId]
  )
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
  const totalCount = filteredPostings.length
  const hasSelection = !!selectedId

  // Handlers
  const handleSelect = React.useCallback(
    (id: string) => {
      // Toggle: if already selected, deselect; otherwise select
      onChange(selectedId === id ? undefined : id)
    },
    [selectedId, onChange]
  )

  const handleClearSelection = React.useCallback(() => {
    onChange(undefined)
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

      {/* Selection status bar */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-3">
          {hasSelection && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearSelection}
              className="h-auto p-0 text-sm font-medium text-gray-500 hover:bg-transparent hover:text-gray-700 hover:underline"
            >
              {t("journeys.trigger.deselect")}
            </Button>
          )}
        </div>
        <span
          className={cn("text-sm", hasSelection ? "font-medium text-purple-600" : "text-gray-500")}
          aria-live="polite"
        >
          {hasSelection
            ? t("journeys.trigger.oneSelected")
            : t("journeys.trigger.noneSelectedOf", { total: totalCount })}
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
        <div
          className="max-h-80 overflow-y-auto"
          role="radiogroup"
          aria-label={t("journeys.trigger.jobPostingSelection")}
        >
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
                    {items.map((jp) => {
                      const isDisabled = isLinkedToOtherJourney(jp)
                      const linkedJourneyName = isDisabled ? jp.journey?.name : undefined
                      return (
                        <JobPostingItem
                          key={jp.id}
                          jobPosting={jp}
                          isSelected={selectedId === jp.id}
                          isDisabled={isDisabled}
                          linkedJourneyName={linkedJourneyName}
                          onSelect={() => handleSelect(jp.id)}
                          t={t}
                        />
                      )
                    })}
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
