"use client"

import { useTranslations } from "@/lib/i18n"
import type { JourneyStatus } from "@/types/journey"
import { JOURNEY_STATUS_META } from "@/types/journey"

import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { BuildingIcon, JourneyIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "../atoms/table"
import { EmptyState } from "../molecules/empty-state"
import {
  AddJourneyCard,
  JourneyCard,
  JourneyListRow,
  type JourneySummary,
} from "../molecules/journey-card"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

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

  // Delete modal state
  readonly journeyToDelete: JourneySummary | null
  readonly isDeleting: boolean

  // Handlers
  readonly onSearchChange: (query: string) => void
  readonly onStatusFilterChange: (status: JourneyStatus | "ALL") => void
  readonly onViewModeChange: (mode: ViewMode) => void
  readonly onCreateJourney: () => void
  readonly onEditJourney: (journeyId: string) => void
  readonly onDeleteJourney: (journey: JourneySummary) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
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

  const hasAnyJourneys = (totalJourneysCount ?? journeys.length) > 0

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
      {hasAnyJourneys && (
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
      {!hasAnyJourneys ? (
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
        <div className="rounded-lg border border-gray-200 bg-white">
          <Table className="min-w-[900px]">
            <TableHeader className="bg-gray-50">
              <TableRow hoverable={false} className="border-b border-gray-200">
                <TableHead className="font-medium text-gray-600">
                  {t("journeys.columns.name")}
                </TableHead>
                <TableHead className="font-medium text-gray-600">
                  {t("journeys.columns.status")}
                </TableHead>
                <TableHead className="font-medium text-gray-600">
                  {t("journeys.columns.trigger")}
                </TableHead>
                <TableHead align="center" className="font-medium text-gray-600">
                  {t("journeys.columns.steps")}
                </TableHead>
                <TableHead align="center" className="font-medium text-gray-600">
                  {t("journeys.columns.notifications")}
                </TableHead>
                <TableHead align="center" className="font-medium text-gray-600">
                  {t("journeys.columns.executions")}
                </TableHead>
                <TableHead className="font-medium text-gray-600">
                  {t("journeys.columns.jobPostings")}
                </TableHead>
                <TableHead className="font-medium text-gray-600">
                  {t("journeys.columns.created")}
                </TableHead>
                {canManageJourneys && (
                  <TableHead align="right" className="font-medium text-gray-600">
                    {t("common.actions")}
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {journeys.map((journey) => (
                <JourneyListRow
                  key={journey.id}
                  journey={journey}
                  onEdit={() => onEditJourney(journey.id)}
                  onDelete={() => onDeleteJourney(journey)}
                  canManage={canManageJourneys}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* No Results */}
      {hasAnyJourneys && journeys.length === 0 && (searchQuery || statusFilter !== "ALL") && (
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
            {t("jobPostings.clearFilters")}
          </Button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!journeyToDelete}
        onClose={onCancelDelete}
        title={t("journeys.deleteTitle")}
        size="sm"
      >
        <p className="mb-4 text-gray-600">
          {t("journeys.deleteConfirm")}{" "}
          <span className="font-semibold">{journeyToDelete?.name}</span>?{" "}
          {t("journeys.deleteWarning")}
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
            {isDeleting ? t("common.deleting") : t("common.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
