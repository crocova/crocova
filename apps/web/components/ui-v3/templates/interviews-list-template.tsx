"use client"

import { useTranslations } from "@/lib/i18n"
import type {
  InterviewStatus,
  ScheduledInterviewWithParticipantsDto,
} from "@/types/interview-template"

import { Button } from "../atoms/button"
import { CalendarIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { EmptyState } from "../molecules/empty-state"
import { InterviewTable, type SortColumn, type SortDirection } from "../molecules/interview-table"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

export type { SortColumn, SortDirection }

// Status filter tabs
type StatusFilter = "all" | InterviewStatus

interface InterviewsListTemplateProps {
  // Data
  readonly interviews: ScheduledInterviewWithParticipantsDto[]

  // State
  readonly isLoading: boolean
  readonly canManageInterviews: boolean

  // Filters
  readonly searchQuery: string
  readonly statusFilter: StatusFilter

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

  // Modal states
  readonly interviewToCancel: ScheduledInterviewWithParticipantsDto | null
  readonly isCancelling: boolean

  // Handlers
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onStatusFilterChange: (status: StatusFilter) => void
  readonly onViewDetails: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onReschedule: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onCancel: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onConfirmCancel: () => void
  readonly onCancelCancelModal: () => void
  readonly onComplete: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onMarkNoShow: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onClearFilters?: () => void
}

const statusFilters: { value: StatusFilter; labelKey: string }[] = [
  { value: "all", labelKey: "interviews.filters.all" },
  { value: "PENDING_SCHEDULING", labelKey: "interviews.filters.pending" },
  { value: "SCHEDULED", labelKey: "interviews.filters.scheduled" },
  { value: "COMPLETED", labelKey: "interviews.filters.completed" },
  { value: "CANCELLED", labelKey: "interviews.filters.cancelled" },
]

export function InterviewsListTemplate({
  interviews,
  isLoading,
  canManageInterviews,
  searchQuery,
  statusFilter,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  interviewToCancel,
  isCancelling,
  onSearchChange,
  onSearch,
  onStatusFilterChange,
  onViewDetails,
  onReschedule,
  onCancel,
  onConfirmCancel,
  onCancelCancelModal,
  onComplete,
  onMarkNoShow,
  onClearFilters,
}: InterviewsListTemplateProps) {
  const t = useTranslations()

  const hasAnyInterviews = totalItems > 0 || interviews.length > 0
  const hasActiveFilters = !!searchQuery || statusFilter !== "all"
  const isRefreshing = isLoading

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader title={t("interviews.title")} subtitle={t("interviews.subtitle")} />

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyInterviews || hasActiveFilters) && (
        <div className="mb-6 space-y-4">
          {/* Status tabs */}
          <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
            {statusFilters.map((filter) => (
              <Button
                key={filter.value}
                variant="ghost"
                size="sm"
                onClick={() => onStatusFilterChange(filter.value)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  statusFilter === filter.value
                    ? "bg-purple-100 text-purple-700"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                {t(filter.labelKey)}
              </Button>
            ))}
          </div>

          {/* Search */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                placeholder={t("interviews.searchPlaceholder")}
                className="rounded-r-none border-r-0 sm:w-72"
              />
              <Button variant="default" onClick={onSearch} className="h-12 rounded-l-none">
                <SearchIcon size="sm" className="mr-2" />
                {t("common.search")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {!hasAnyInterviews && !hasActiveFilters && !isLoading ? (
        <EmptyState
          icon={<CalendarIcon size="lg" />}
          title={t("interviews.noInterviews")}
          description={t("interviews.noInterviewsDescription")}
        />
      ) : (
        <InterviewTable
          interviews={interviews}
          onViewDetails={onViewDetails}
          onReschedule={onReschedule}
          onCancel={onCancel}
          onComplete={onComplete}
          onMarkNoShow={onMarkNoShow}
          canManage={canManageInterviews}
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
                <p className="text-gray-500">{t("interviews.noResults")}</p>
                <Button
                  variant="ghost"
                  onClick={() => onClearFilters?.()}
                  className="mt-2 text-purple-600"
                >
                  {t("interviews.clearFilters")}
                </Button>
              </div>
            ) : undefined
          }
        />
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={!!interviewToCancel}
        onClose={onCancelCancelModal}
        title={t("interviews.cancelInterview")}
        size="sm"
      >
        <p className="mb-4 text-gray-600">
          {t("interviews.cancelConfirmStart")}{" "}
          <span className="font-semibold">{interviewToCancel?.title}</span>{" "}
          {t("interviews.cancelConfirmWith")}{" "}
          <span className="font-semibold">{interviewToCancel?.candidateName}</span>
          {t("interviews.cancelConfirmEnd")}
        </p>
        <ModalFooter>
          <Button variant="outline" onClick={onCancelCancelModal} disabled={isCancelling}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="default"
            onClick={onConfirmCancel}
            disabled={isCancelling}
            className="bg-red-600 hover:bg-red-700"
          >
            {isCancelling ? t("common.cancelling") : t("interviews.cancelInterview")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
