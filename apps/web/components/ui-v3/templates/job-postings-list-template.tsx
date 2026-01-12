"use client"

import type { JobPostingSummaryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { BriefcaseIcon, PlusIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { EmptyState } from "../molecules/empty-state"
import { AddJobPostingCard, JobPostingCard } from "../molecules/job-posting-card"
import {
  JobPostingTable,
  type SortColumn,
  type SortDirection,
} from "../molecules/job-posting-table"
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

  // Highlight newly created/edited job posting
  readonly highlightedJobPostingId?: string | null

  // Filters
  readonly searchQuery: string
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
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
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
  highlightedJobPostingId,
  searchQuery,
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
  onSearch,
  onViewModeChange,
  onCreateJobPosting,
  onEditJobPosting,
  onDeleteJobPosting,
  onConfirmDelete,
  onCancelDelete,
  onClearFilters,
}: JobPostingsListTemplateProps) {
  const t = useTranslations()

  // Use totalItems for determining if we should show filters (data exists in DB)
  // Use jobPostings.length for current page results
  const hasAnyJobPostings = totalItems > 0 || jobPostings.length > 0
  const hasActiveFilters = !!searchQuery

  // Loading state - for subtle loading indicator (same for initial and refresh)
  const isRefreshing = isLoading

  // Helper to render content based on state
  function renderJobPostingsContent() {
    if (!hasAnyJobPostings && !hasActiveFilters && !isLoading) {
      return (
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
      )
    }

    if (viewMode === "list") {
      return (
        <JobPostingTable
          jobPostings={jobPostings}
          onEdit={onEditJobPosting}
          onDelete={onDeleteJobPosting}
          canManage={canManageJobPostings}
          highlightedJobPostingId={highlightedJobPostingId}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
          isRefreshing={isRefreshing}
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
      )
    }

    return (
      <div
        className={
          isRefreshing ? "pointer-events-none opacity-50 transition-opacity duration-200" : ""
        }
      >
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
              isHighlighted={jobPosting.id === highlightedJobPostingId}
            />
          ))}
        </div>
      </div>
    )
  }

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

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyJobPostings || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                placeholder={t("common.search")}
                className="rounded-r-none border-r-0 sm:w-72"
              />
              <Button variant="default" onClick={onSearch} className="h-12 rounded-l-none">
                <SearchIcon size="sm" className="mr-2" />
                {t("common.search")}
              </Button>
            </div>
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {renderJobPostingsContent()}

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
