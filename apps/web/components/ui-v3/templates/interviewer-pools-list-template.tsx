"use client"

import { useTranslations } from "@/lib/i18n"
import type { InterviewerPoolWithDetailsDto, PoolSelectionMode } from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { EditIcon, InterviewersIcon, PlusIcon, SearchIcon, TrashIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import {
  InterviewerPoolTable,
  type SortColumn,
  type SortDirection,
} from "../molecules/interviewer-pool-table"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type { SortColumn, SortDirection, ViewMode }

// Selection mode badge colors
const SELECTION_MODE_STYLES: Record<PoolSelectionMode, { bg: string; text: string; icon: string }> =
  {
    ROUND_ROBIN: { bg: "bg-blue-100", text: "text-blue-700", icon: "↻" },
    LOAD_BALANCED: { bg: "bg-green-100", text: "text-green-700", icon: "⚖" },
    RANDOM: { bg: "bg-amber-100", text: "text-amber-700", icon: "🎲" },
    MANUAL: { bg: "bg-gray-100", text: "text-gray-700", icon: "👆" },
  }

interface InterviewerPoolsListTemplateProps {
  // Data
  readonly pools: InterviewerPoolWithDetailsDto[]

  // State
  readonly isLoading: boolean
  readonly canManagePools: boolean

  // View mode
  readonly viewMode: ViewMode
  readonly onViewModeChange: (mode: ViewMode) => void

  // Search
  readonly searchQuery: string
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onClearFilters?: () => void

  // Sort (for list view)
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (itemsPerPage: number) => void

  // Highlight newly created/edited pool
  readonly highlightedPoolId?: string | null

  // Delete modal state
  readonly poolToDelete: InterviewerPoolWithDetailsDto | null
  readonly isDeleting: boolean

  // Handlers
  readonly onCreatePool: () => void
  readonly onViewPool: (poolId: string) => void
  readonly onEditPool: (poolId: string) => void
  readonly onDeletePool: (pool: InterviewerPoolWithDetailsDto) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
}

function SelectionModeBadge({ mode }: { readonly mode: PoolSelectionMode }) {
  const t = useTranslations()
  const style = SELECTION_MODE_STYLES[mode]

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${style.bg} ${style.text}`}
    >
      <span>{style.icon}</span>
      {t(`interviewerPools.selectionModes.${mode}`)}
    </span>
  )
}

function PoolCard({
  pool,
  canManage,
  isHighlighted,
  onView,
  onEdit,
  onDelete,
}: {
  readonly pool: InterviewerPoolWithDetailsDto
  readonly canManage: boolean
  readonly isHighlighted: boolean
  readonly onView: () => void
  readonly onEdit: () => void
  readonly onDelete: () => void
}) {
  const t = useTranslations()

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <CardContainer
      padding="md"
      shadow="sm"
      className={`group relative cursor-pointer transition-shadow hover:shadow-md ${
        isHighlighted ? "ring-2 ring-purple-400 ring-offset-2" : ""
      }`}
      onClick={onView}
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-lg font-bold text-[#a800b7]">
          {pool.name.charAt(0).toUpperCase()}
        </div>
        {canManage && (
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              title={t("interviewerPools.edit")}
            >
              <EditIcon size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
              title={t("interviewerPools.delete")}
            >
              <TrashIcon size="sm" />
            </Button>
          </div>
        )}
      </div>

      {/* Name and Selection Mode */}
      <div className="mb-2 flex items-center gap-2">
        <Heading level={3} size="md">
          {pool.name}
        </Heading>
      </div>
      <div className="mb-3">
        <SelectionModeBadge mode={pool.selectionMode} />
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-2 text-sm text-gray-500">
        {pool.description || t("interviewerPools.noMembersDescription")}
      </p>

      {/* Stats Row */}
      <div className="mb-3 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <span className="font-semibold text-gray-900">{pool.memberCount}</span>
          <span className="text-gray-500">{t("interviewerPools.members")}</span>
        </div>
        <span className="text-gray-300">•</span>
        <div className="flex items-center gap-1">
          <span className="font-semibold text-green-600">{pool.availableMemberCount}</span>
          <span className="text-gray-500">{t("interviewerPools.stats.active")}</span>
        </div>
      </div>

      {/* This Week */}
      <div className="mb-4 rounded-lg bg-gray-50 p-3">
        <p className="mb-2 text-xs font-medium text-gray-500">
          {t("interviewerPools.stats.thisWeek")}
        </p>
        <div className="text-sm">
          <span className="font-semibold text-amber-600">{pool.scheduledThisWeek}</span>
          <span className="text-gray-400"> {t("interviewerPools.reserved")} / </span>
          <span className="font-semibold text-[#a800b7]">{pool.finishedThisWeek}</span>
          <span className="text-gray-400"> {t("interviewerPools.finished")} / </span>
          <span className="font-semibold text-green-600">{pool.openSlotsThisWeek}</span>
          <span className="text-gray-400"> {t("interviewerPools.available")}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        {pool.creator && (
          <div className="flex items-center gap-2">
            <Avatar
              src={pool.creator.image}
              fallback={pool.creator.name?.[0] || pool.creator.email[0]}
              size="sm"
            />
            <div>
              <p className="text-xs text-gray-500">{t("interviewerPools.createdBy")}</p>
              <p className="text-sm font-medium text-gray-900">
                {pool.creator.name || pool.creator.email}
              </p>
            </div>
          </div>
        )}
        <div className="text-right">
          <p className="text-xs text-gray-500">{t("interviewerPools.created")}</p>
          <p className="text-sm text-gray-600">{formatDate(pool.createdAt)}</p>
        </div>
      </div>
    </CardContainer>
  )
}

export function InterviewerPoolsListTemplate({
  pools,
  isLoading,
  canManagePools,
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  onSearch,
  onClearFilters,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  highlightedPoolId,
  poolToDelete,
  isDeleting,
  onCreatePool,
  onViewPool,
  onEditPool,
  onDeletePool,
  onConfirmDelete,
  onCancelDelete,
}: InterviewerPoolsListTemplateProps) {
  const t = useTranslations()

  // Helper variables for state checks
  const hasAnyPools = totalItems > 0 || pools.length > 0
  const hasActiveFilters = !!searchQuery
  const isRefreshing = isLoading

  // Helper to render content based on state
  function renderPoolsContent() {
    // No pools and no active filters - show empty state (only when not loading)
    if (!hasAnyPools && !hasActiveFilters && !isLoading) {
      return (
        <EmptyState
          icon={<InterviewersIcon size="lg" />}
          title={t("interviewerPools.noPools")}
          description={t("interviewerPools.noPoolsDescription")}
          action={
            canManagePools
              ? { label: t("interviewerPools.create"), onClick: onCreatePool }
              : undefined
          }
        />
      )
    }

    // No results from search/filter
    if (pools.length === 0 && hasActiveFilters) {
      return (
        <div className="py-12 text-center">
          <p className="mb-4 text-gray-500">{t("interviewerPools.noResults")}</p>
          {onClearFilters && (
            <Button variant="outline" onClick={onClearFilters}>
              {t("interviewerPools.clearFilters")}
            </Button>
          )}
        </div>
      )
    }

    if (viewMode === "list") {
      return (
        <InterviewerPoolTable
          pools={pools}
          onView={onViewPool}
          onEdit={onEditPool}
          onDelete={onDeletePool}
          canManage={canManagePools}
          highlightedPoolId={highlightedPoolId}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          isRefreshing={isRefreshing}
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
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
          {canManagePools && (
            <Button
              variant="ghost"
              onClick={onCreatePool}
              className="flex h-auto min-h-[280px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-gray-500 transition-colors hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
            >
              <PlusIcon size="lg" className="mb-2" />
              <span className="text-sm font-medium">{t("interviewerPools.createNew")}</span>
            </Button>
          )}

          {/* Pool Cards */}
          {pools.map((pool) => (
            <PoolCard
              key={pool.id}
              pool={pool}
              canManage={canManagePools}
              isHighlighted={pool.id === highlightedPoolId}
              onView={() => onViewPool(pool.id)}
              onEdit={() => onEditPool(pool.id)}
              onDelete={() => onDeletePool(pool)}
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
        title={t("interviewerPools.title")}
        subtitle={t("interviewerPools.subtitle")}
        actions={
          canManagePools && (
            <Button onClick={onCreatePool}>
              <PlusIcon size="sm" className="mr-2" />
              {t("interviewerPools.create")}
            </Button>
          )
        }
      />

      {/* Search Bar & View Toggle */}
      {(isLoading || hasAnyPools || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {renderPoolsContent()}

      {/* Delete Pool Modal */}
      <Modal
        isOpen={!!poolToDelete}
        onClose={onCancelDelete}
        title={t("interviewerPools.delete")}
        size="sm"
      >
        <div className="py-4">
          <p className="text-gray-600">{t("interviewerPools.deleteConfirm")}</p>
          {poolToDelete && poolToDelete.memberCount > 0 && (
            <p className="mt-2 text-sm text-amber-600">
              {t("interviewerPools.deleteWarning", { count: poolToDelete.memberCount })}
            </p>
          )}
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={onCancelDelete} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={onConfirmDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? t("common.deleting") : t("interviewerPools.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
