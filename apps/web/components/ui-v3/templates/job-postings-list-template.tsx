"use client"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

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

export type { SortColumn, SortDirection, ViewMode }

interface JobPostingsListTemplateProps {
  // Data
  readonly jobPostings: JobPostingSummaryDto[]

  // State
  readonly isLoading: boolean
  readonly canManageJobPostings: boolean

  // Filters
  readonly searchQuery: string
  readonly statusFilter: JobPostingStatus | "ALL"
  readonly viewMode: ViewMode

  // Sort
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (itemsPerPage: number) => void

  // Delete modal state
  readonly jobPostingToDelete: JobPostingSummaryDto | null
  readonly isDeleting: boolean

  // Handlers
  readonly onSearchChange: (query: string) => void
  readonly onStatusFilterChange: (status: JobPostingStatus | "ALL") => void
  readonly onViewModeChange: (mode: ViewMode) => void
  readonly onCreateJobPosting: () => void
  readonly onEditJobPosting: (jobPostingId: string) => void
  readonly onDeleteJobPosting: (jobPosting: JobPostingSummaryDto) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onClearFilters?: () => void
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
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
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
  onClearFilters,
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

  // Use totalItems for determining if we should show filters (data exists in DB)
  // Use jobPostings.length for current page results
  const hasAnyJobPostings = totalItems > 0 || jobPostings.length > 0
  const hasActiveFilters = searchQuery || statusFilter !== "ALL"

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
              {t("jobPostings.createNew")}
            </Button>
          )
        }
      />

      {/* Filters - show when we have data or active filters */}
      {(hasAnyJobPostings || hasActiveFilters) && (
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
              onChange={(value) => onStatusFilterChange(value as JobPostingStatus | "ALL")}
              size="md"
              fullWidth
              className="sm:w-40"
            />
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {!hasAnyJobPostings && !hasActiveFilters ? (
        <EmptyState
          icon={<BriefcaseIcon size="lg" />}
          title={t("jobPostings.noJobPostings")}
          description={t("jobPostings.noJobPostingsDescription")}
          action={
            canManageJobPostings
              ? { label: t("jobPostings.createNew"), onClick: onCreateJobPosting }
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
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
          emptyState={
            hasActiveFilters ? (
              <div className="text-center">
                <p className="text-gray-500">{t("jobPostings.noResults")}</p>
                <Button
                  variant="ghost"
                  onClick={() => onClearFilters?.()}
                  className="mt-2 text-purple-600"
                >
                  {t("jobPostings.clearFilters")}
                </Button>
              </div>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Card */}
          {canManageJobPostings && <AddJobPostingCard onClick={onCreateJobPosting} />}

          {/* No results message for card view */}
          {jobPostings.length === 0 && hasActiveFilters && (
            <div className="col-span-full py-12 text-center">
              <p className="text-gray-500">{t("jobPostings.noResults")}</p>
              <Button
                variant="ghost"
                onClick={() => onClearFilters?.()}
                className="mt-2 text-purple-600"
              >
                {t("jobPostings.clearFilters")}
              </Button>
            </div>
          )}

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
