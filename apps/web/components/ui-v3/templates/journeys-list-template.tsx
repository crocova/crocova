"use client"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { JourneyIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Select } from "../atoms/select"
import { EmptyState } from "../molecules/empty-state"
import { AddJourneyCard, JourneyCard } from "../molecules/journey-card"
import { JourneyTable, type SortColumn, type SortDirection } from "../molecules/journey-table"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type { SortColumn, SortDirection }

interface JourneysListTemplateProps {
  // Data
  journeys: JourneyWithDetailsDto[]

  // State
  isLoading: boolean
  canManageJourneys: boolean

  // Filters
  searchQuery: string
  statusFilter: JourneyStatus | "ALL"
  viewMode: ViewMode

  // Sort
  sortColumn: SortColumn | null
  sortDirection: SortDirection
  onSort: (column: SortColumn) => void

  // Delete modal state
  journeyToDelete: JourneyWithDetailsDto | null
  isDeleting: boolean

  // Handlers
  onSearchChange: (query: string) => void
  onStatusFilterChange: (status: JourneyStatus | "ALL") => void
  onViewModeChange: (mode: ViewMode) => void
  onCreateJourney: () => void
  onEditJourney: (journeyId: string) => void
  onDeleteJourney: (journey: JourneyWithDetailsDto) => void
  onConfirmDelete: () => void
  onCancelDelete: () => void
}

export function JourneysListTemplate({
  journeys,
  isLoading,
  canManageJourneys,
  searchQuery,
  statusFilter,
  viewMode,
  sortColumn,
  sortDirection,
  onSort,
  journeyToDelete,
  isDeleting,
  onSearchChange,
  onStatusFilterChange,
  onViewModeChange,
  onCreateJourney,
  onEditJourney,
  onDeleteJourney,
  onConfirmDelete,
  onCancelDelete,
}: JourneysListTemplateProps) {
  const t = useTranslations()

  const statusFilterOptions = [
    { value: "ALL", label: t("common.all") },
    { value: "DRAFT", label: t("journeys.status.draft") },
    { value: "PUBLISHED", label: t("journeys.status.published") },
    { value: "CLOSED", label: t("journeys.status.closed") },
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

  const hasJourneys = journeys.length > 0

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

      {/* Filters */}
      {hasJourneys && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("common.search")}
              className="sm:max-w-xs"
            />
            <Select
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as JourneyStatus | "ALL")}
              className="sm:max-w-xs"
            />
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {!hasJourneys ? (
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
      ) : viewMode === "list" ? (
        <JourneyTable
          journeys={journeys}
          onEdit={onEditJourney}
          onDelete={onDeleteJourney}
          canManage={canManageJourneys}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Card */}
          {canManageJourneys && <AddJourneyCard onClick={onCreateJourney} />}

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
      )}

      {/* No Results */}
      {hasJourneys && journeys.length === 0 && (searchQuery || statusFilter !== "ALL") && (
        <div className="py-12 text-center">
          <p className="text-gray-500">{t("journeys.noResults")}</p>
          <Button
            variant="ghost"
            onClick={() => {
              onSearchChange("")
              onStatusFilterChange("ALL")
            }}
            className="mt-2 text-purple-600"
          >
            {t("journeys.clearFilters")}
          </Button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!journeyToDelete}
        onClose={onCancelDelete}
        title={t("journeys.delete")}
        size="sm"
      >
        <p className="mb-4 text-gray-600">
          {t("journeys.deleteConfirmStart")}{" "}
          <span className="font-semibold">{journeyToDelete?.title}</span>
          {t("journeys.deleteConfirmEnd")}
        </p>
        {journeyToDelete && journeyToDelete.applicantCount > 0 && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            {t("journeys.deleteWarningApplicants", { count: journeyToDelete.applicantCount })}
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
            {isDeleting ? t("common.deleting") : t("journeys.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
