"use client"

import { useTranslations } from "@/lib/i18n"
import type { JourneyStatus } from "@/types/journey"
import { JOURNEY_STATUS_META } from "@/types/journey"

import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { BuildingIcon, JourneyIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { EmptyState } from "../molecules/empty-state"
import { AddJourneyCard, JourneyCard, type JourneySummary } from "../molecules/journey-card"
import { JourneyTable } from "../molecules/journey-table"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type SortColumn = "name" | "status" | "triggerType" | "stepsCount" | "createdAt"
export type SortDirection = "asc" | "desc"

export type { ViewMode, JourneySummary }

interface JourneysListTemplateProps {
  // Data
  readonly journeys: JourneySummary[]
  readonly totalJourneysCount?: number // Unfiltered count for "no results" detection

  // State
  readonly isLoading: boolean
  readonly canManageJourneys: boolean
  readonly hasOrganization?: boolean

  // Filters
  readonly searchQuery: string
  readonly statusFilter: JourneyStatus | "ALL"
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
  readonly journeyToDelete: JourneySummary | null
  readonly isDeleting: boolean
  readonly isArchiving: boolean

  // Handlers
  readonly onSearchChange: (query: string) => void
  readonly onStatusFilterChange: (status: JourneyStatus | "ALL") => void
  readonly onViewModeChange: (mode: ViewMode) => void
  readonly onCreateJourney: () => void
  readonly onEditJourney: (journeyId: string) => void
  readonly onDeleteJourney: (journey: JourneySummary) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onArchiveJourney: () => void
  readonly onRestoreJourney?: (journey: JourneySummary) => void
  readonly onClearFilters?: () => void
}

export function JourneysListTemplate({
  journeys,
  totalJourneysCount,
  isLoading,
  canManageJourneys,
  hasOrganization = true,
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
  journeyToDelete,
  isDeleting,
  isArchiving,
  onSearchChange,
  onStatusFilterChange,
  onViewModeChange,
  onCreateJourney,
  onEditJourney,
  onDeleteJourney,
  onConfirmDelete,
  onCancelDelete,
  onArchiveJourney,
  onRestoreJourney,
  onClearFilters,
}: JourneysListTemplateProps) {
  const t = useTranslations()

  const statusFilterOptions = [
    { value: "ALL", label: t("common.all") },
    { value: "DRAFT", label: JOURNEY_STATUS_META.DRAFT.label },
    { value: "ACTIVE", label: JOURNEY_STATUS_META.ACTIVE.label },
    { value: "PAUSED", label: JOURNEY_STATUS_META.PAUSED.label },
    { value: "ARCHIVED", label: JOURNEY_STATUS_META.ARCHIVED.label },
  ]

  // No organization state
  if (!hasOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <EmptyState
          icon={<BuildingIcon size="lg" />}
          title={t("journeys.noOrgSelected")}
          description={t("journeys.selectOrCreateOrg")}
        />
      </div>
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <LoadingSkeleton variant={viewMode === "list" ? "table" : "card"} count={3} />
      </div>
    )
  }

  // Use totalItems for determining if we should show filters (data exists in DB)
  const hasAnyJourneys = totalItems > 0 || (totalJourneysCount ?? journeys.length) > 0
  const hasActiveFilters = searchQuery !== "" || statusFilter !== "ALL"

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("journeys.title")}
        subtitle={t("journeys.subtitle")}
        actions={
          canManageJourneys && (
            <Button onClick={onCreateJourney}>
              <PlusIcon size="sm" className="mr-2" />
              {t("journeys.create")}
            </Button>
          )
        }
      />

      {/* Filters - show when we have data or active filters */}
      {(hasAnyJourneys || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("journeys.search")}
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
      {!hasAnyJourneys && !hasActiveFilters ? (
        <EmptyState
          icon={<JourneyIcon size="lg" />}
          title={t("journeys.noJourneys")}
          description={t("journeys.noJourneysDescription")}
          action={
            canManageJourneys
              ? { label: t("journeys.create"), onClick: onCreateJourney }
              : undefined
          }
        />
      ) : viewMode === "cards" ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Card */}
          {canManageJourneys && <AddJourneyCard onClick={onCreateJourney} />}

          {/* No results message for card view */}
          {journeys.length === 0 && hasActiveFilters && (
            <div className="col-span-full py-12 text-center">
              <p className="text-gray-500">{t("journeys.noResults")}</p>
              <Button
                variant="ghost"
                onClick={() => onClearFilters?.()}
                className="mt-2 text-purple-600"
              >
                {t("journeys.clearFilters")}
              </Button>
            </div>
          )}

          {/* Journey Cards */}
          {journeys.map((journey) => (
            <JourneyCard
              key={journey.id}
              journey={journey}
              onEdit={() => onEditJourney(journey.id)}
              onDelete={() => onDeleteJourney(journey)}
              canManage={canManageJourneys}
            />
          ))}
        </div>
      ) : (
        /* List View */
        <JourneyTable
          journeys={journeys}
          onEdit={onEditJourney}
          onDelete={onDeleteJourney}
          onRestore={onRestoreJourney}
          canManage={canManageJourneys}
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
                <p className="text-gray-500">{t("journeys.noResults")}</p>
                <Button variant="ghost" onClick={onClearFilters} className="mt-2 text-purple-600">
                  {t("jobPostings.clearFilters")}
                </Button>
              </div>
            ) : undefined
          }
        />
      )}

      {/* Delete/Archive Confirmation Modal */}
      <Modal
        isOpen={!!journeyToDelete}
        onClose={onCancelDelete}
        title={t("journeys.deleteTitle")}
        size="sm"
      >
        <p className="mb-2 text-gray-600">
          {t("journeys.deleteConfirmMessage")}{" "}
          <span className="font-semibold">{journeyToDelete?.name}</span>?
        </p>
        <p className="mb-4 text-sm text-gray-500">{t("journeys.archiveHint")}</p>
        <ModalFooter>
          <Button variant="outline" onClick={onCancelDelete} disabled={isDeleting || isArchiving}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="outline"
            onClick={onArchiveJourney}
            disabled={isDeleting || isArchiving || journeyToDelete?.status === "ACTIVE"}
            className="border-amber-300 text-amber-700 hover:bg-amber-50"
          >
            {isArchiving ? t("common.archiving") : t("common.archive")}
          </Button>
          <Button
            variant="default"
            onClick={onConfirmDelete}
            disabled={isDeleting || isArchiving}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? t("common.deleting") : t("common.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
