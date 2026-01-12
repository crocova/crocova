"use client"

import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { BuildingIcon, JourneyIcon, PlusIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { EmptyState } from "../molecules/empty-state"
import { AddJourneyCard, JourneyCard, type JourneySummary } from "../molecules/journey-card"
import { JourneyTable } from "../molecules/journey-table"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { PrerequisitesWarning } from "../molecules/prerequisites-warning"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type SortColumn = "name" | "status" | "triggerType" | "stepsCount" | "createdAt"
export type SortDirection = "asc" | "desc"

export type { ViewMode, JourneySummary }

// View type for content rendering
type ContentViewType = "no-organization" | "no-journeys" | "cards" | "table"

/**
 * Determine which view type to render based on state.
 */
function getContentViewType(params: {
  hasOrganization: boolean
  hasAnyJourneys: boolean
  hasActiveFilters: boolean
  isLoading: boolean
  viewMode: ViewMode
}): ContentViewType {
  const { hasOrganization, hasAnyJourneys, hasActiveFilters, isLoading, viewMode } = params
  if (!hasOrganization) return "no-organization"
  if (!hasAnyJourneys && !hasActiveFilters && !isLoading) return "no-journeys"
  return viewMode === "cards" ? "cards" : "table"
}

/**
 * Cards grid view component - extracted to reduce complexity
 */
function JourneysCardsView({
  journeys,
  canManageJourneys,
  hasActiveFilters,
  isRefreshing,
  highlightedJourneyId,
  onCreateJourney,
  onViewJourney,
  onEditJourney,
  onDeleteJourney,
  onClearFilters,
  t,
}: {
  readonly journeys: JourneySummary[]
  readonly canManageJourneys: boolean
  readonly hasActiveFilters: boolean
  readonly isRefreshing: boolean
  readonly highlightedJourneyId?: string | null
  readonly onCreateJourney: () => void
  readonly onViewJourney: (id: string) => void
  readonly onEditJourney: (id: string) => void
  readonly onDeleteJourney: (journey: JourneySummary) => void
  readonly onClearFilters?: () => void
  readonly t: ReturnType<typeof useTranslations>
}) {
  return (
    <div
      className={
        isRefreshing ? "pointer-events-none opacity-50 transition-opacity duration-200" : ""
      }
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {canManageJourneys && <AddJourneyCard onClick={onCreateJourney} />}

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

        {journeys.map((journey) => (
          <JourneyCard
            key={journey.id}
            journey={journey}
            onView={() => onViewJourney(journey.id)}
            onEdit={() => onEditJourney(journey.id)}
            onDelete={() => onDeleteJourney(journey)}
            canManage={canManageJourneys}
            isHighlighted={journey.id === highlightedJourneyId}
          />
        ))}
      </div>
    </div>
  )
}

interface JourneysListTemplateProps {
  // Data
  readonly journeys: JourneySummary[]
  readonly totalJourneysCount?: number // Unfiltered count for "no results" detection

  // State
  readonly isLoading: boolean
  readonly canManageJourneys: boolean
  readonly hasOrganization?: boolean
  readonly hasJobDescriptions?: boolean
  readonly hasEmailTemplates?: boolean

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
  readonly journeyToDelete: JourneySummary | null
  readonly isDeleting: boolean
  readonly isArchiving: boolean

  // Handlers
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onViewModeChange: (mode: ViewMode) => void
  readonly onCreateJourney: () => void
  readonly onViewJourney: (journeyId: string) => void
  readonly onEditJourney: (journeyId: string) => void
  readonly onDeleteJourney: (journey: JourneySummary) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onArchiveJourney: () => void
  readonly onRestoreJourney?: (journey: JourneySummary) => void
  readonly onClearFilters?: () => void

  // Highlight newly created/edited journey
  readonly highlightedJourneyId?: string | null
}

export function JourneysListTemplate({
  journeys,
  totalJourneysCount,
  isLoading,
  canManageJourneys,
  hasOrganization = true,
  hasJobDescriptions = true,
  hasEmailTemplates = true,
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
  journeyToDelete,
  isDeleting,
  isArchiving,
  onSearchChange,
  onSearch,
  onViewModeChange,
  onCreateJourney,
  onViewJourney,
  onEditJourney,
  onDeleteJourney,
  onConfirmDelete,
  onCancelDelete,
  onArchiveJourney,
  onRestoreJourney,
  onClearFilters,
  highlightedJourneyId,
}: JourneysListTemplateProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  // Use totalItems for determining if we should show filters (data exists in DB)
  const hasAnyJourneys = totalItems > 0 || (totalJourneysCount ?? journeys.length) > 0
  const hasActiveFilters = searchQuery !== ""

  // Loading state - for subtle loading indicator (same for initial and refresh)
  const isRefreshing = isLoading

  // Check if prerequisites for journey creation are met
  const hasPrerequisites = hasJobDescriptions && hasEmailTemplates

  // Determine view type
  const contentViewType = getContentViewType({
    hasOrganization,
    hasAnyJourneys,
    hasActiveFilters,
    isLoading,
    viewMode,
  })

  /**
   * Render content based on view type - extracted to avoid nested ternaries
   */
  function renderContent() {
    if (contentViewType === "no-journeys") {
      return (
        <div className="flex flex-col items-center">
          <EmptyState
            icon={<JourneyIcon size="lg" />}
            title={t("journeys.noJourneys")}
            description={t("journeys.noJourneysDescription")}
            action={
              canManageJourneys && hasPrerequisites
                ? { label: t("journeys.create"), onClick: onCreateJourney }
                : undefined
            }
          />
          {!hasPrerequisites && canManageJourneys && (
            <PrerequisitesWarning
              title={t("journeys.prerequisites.title")}
              items={[
                {
                  label: t("journeys.prerequisites.jobDescription"),
                  met: hasJobDescriptions,
                  createHref: `/${locale}/dashboard/job-postings/new`,
                  createLabel: t("common.create"),
                },
                {
                  label: t("journeys.prerequisites.emailTemplate"),
                  met: hasEmailTemplates,
                  createHref: `/${locale}/dashboard/email-templates/new`,
                  createLabel: t("common.create"),
                },
              ]}
            />
          )}
        </div>
      )
    }

    if (contentViewType === "cards") {
      return (
        <JourneysCardsView
          journeys={journeys}
          canManageJourneys={canManageJourneys}
          hasActiveFilters={hasActiveFilters}
          isRefreshing={isRefreshing}
          highlightedJourneyId={highlightedJourneyId}
          onCreateJourney={onCreateJourney}
          onViewJourney={onViewJourney}
          onEditJourney={onEditJourney}
          onDeleteJourney={onDeleteJourney}
          onClearFilters={onClearFilters}
          t={t}
        />
      )
    }

    // Table view (default)
    return (
      <JourneyTable
        journeys={journeys}
        onView={onViewJourney}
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
        isRefreshing={isRefreshing}
        highlightedJourneyId={highlightedJourneyId}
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
    )
  }

  // No organization state
  if (contentViewType === "no-organization") {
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

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyJourneys || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                placeholder={t("journeys.search")}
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
      {renderContent()}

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
