"use client"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { BriefcaseIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { EmptyState } from "../molecules/empty-state"
import { AddJobPostingCard, JobPostingCard } from "../molecules/job-posting-card"
import {
  JobPostingTable,
  type SortColumn,
  type SortDirection,
} from "../molecules/job-posting-table"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type { SortColumn, SortDirection }

interface JobPostingsListTemplateProps {
  // Data
  jobPostings: JourneyWithDetailsDto[]

  // State
  isLoading: boolean
  canManageJobPostings: boolean

  // Filters
  searchQuery: string
  statusFilter: JourneyStatus | "ALL"
  viewMode: ViewMode

  // Sort
  sortColumn: SortColumn | null
  sortDirection: SortDirection
  onSort: (column: SortColumn) => void

  // Delete modal state
  jobPostingToDelete: JourneyWithDetailsDto | null
  isDeleting: boolean

  // Handlers
  onSearchChange: (query: string) => void
  onStatusFilterChange: (status: JourneyStatus | "ALL") => void
  onViewModeChange: (mode: ViewMode) => void
  onCreateJobPosting: () => void
  onEditJobPosting: (jobPostingId: string) => void
  onDeleteJobPosting: (jobPosting: JourneyWithDetailsDto) => void
  onConfirmDelete: () => void
  onCancelDelete: () => void
}

export function JobPostingsListTemplate({
  jobPostings,
  isLoading,
  canManageJobPostings,
  searchQuery,
  statusFilter,
  viewMode,
  sortColumn,
  sortDirection,
  onSort,
  jobPostingToDelete,
  isDeleting,
  onSearchChange,
  onStatusFilterChange,
  onViewModeChange,
  onCreateJobPosting,
  onEditJobPosting,
  onDeleteJobPosting,
  onConfirmDelete,
  onCancelDelete,
}: JobPostingsListTemplateProps) {
  const t = useTranslations()

  const statusFilterOptions = [
    { value: "ALL", label: t("common.all") },
    { value: "DRAFT", label: t("jobPostings.status.draft") },
    { value: "PUBLISHED", label: t("jobPostings.status.published") },
    { value: "CLOSED", label: t("jobPostings.status.closed") },
  ]

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <LoadingSkeleton
          variant={viewMode === "list" ? "table" : "card"}
          count={viewMode === "list" ? 5 : 3}
        />
      </div>
    )
  }

  const hasJobPostings = jobPostings.length > 0

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("jobPostings.title")}
        subtitle={t("jobPostings.subtitle")}
        actions={
          canManageJobPostings && (
            <Button onClick={onCreateJobPosting}>
              <PlusIcon size="sm" className="mr-2" />
              {t("jobPostings.create")}
            </Button>
          )
        }
      />

      {/* Filters */}
      {hasJobPostings && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("common.search")}
              className="sm:w-96"
            />
            <Dropdown
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(value) => onStatusFilterChange(value as JourneyStatus | "ALL")}
              size="md"
              fullWidth
              className="sm:w-40"
            />
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {!hasJobPostings ? (
        <EmptyState
          icon={<BriefcaseIcon size="lg" />}
          title={t("jobPostings.noJobPostings")}
          description={t("jobPostings.noJobPostingsDescription")}
          action={
            canManageJobPostings
              ? { label: t("jobPostings.create"), onClick: onCreateJobPosting }
              : undefined
          }
        />
      ) : viewMode === "list" ? (
        <JobPostingTable
          jobPostings={jobPostings}
          onEdit={onEditJobPosting}
          onDelete={onDeleteJobPosting}
          canManage={canManageJobPostings}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Card */}
          {canManageJobPostings && <AddJobPostingCard onClick={onCreateJobPosting} />}

          {/* Job Posting Cards */}
          {jobPostings.map((jobPosting) => (
            <JobPostingCard
              key={jobPosting.id}
              jobPosting={jobPosting}
              onEdit={() => onEditJobPosting(jobPosting.id)}
              onDelete={() => onDeleteJobPosting(jobPosting)}
              canManage={canManageJobPostings}
            />
          ))}
        </div>
      )}

      {/* No Results */}
      {hasJobPostings && jobPostings.length === 0 && (searchQuery || statusFilter !== "ALL") && (
        <div className="py-12 text-center">
          <p className="text-gray-500">{t("jobPostings.noResults")}</p>
          <Button
            variant="ghost"
            onClick={() => {
              onSearchChange("")
              onStatusFilterChange("ALL")
            }}
            className="mt-2 text-purple-600"
          >
            {t("jobPostings.clearFilters")}
          </Button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!jobPostingToDelete}
        onClose={onCancelDelete}
        title={t("jobPostings.delete")}
        size="sm"
      >
        <p className="mb-4 text-gray-600">
          {t("jobPostings.deleteConfirmStart")}{" "}
          <span className="font-semibold">{jobPostingToDelete?.title}</span>
          {t("jobPostings.deleteConfirmEnd")}
        </p>
        {jobPostingToDelete && jobPostingToDelete.applicantCount > 0 && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            {t("jobPostings.deleteWarningApplicants", {
              count: jobPostingToDelete.applicantCount,
            })}
          </div>
        )}
        <ModalFooter>
          <Button variant="outline" onClick={onCancelDelete} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="default"
            onClick={onConfirmDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? t("common.deleting") : t("jobPostings.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
