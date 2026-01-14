"use client"

import type { JobQuestionGroupWithCreatorDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { HelpCircleIcon, PlusIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { EmptyState } from "../molecules/empty-state"
import {
  JobQuestionGroupTable,
  type JobQuestionGroupSortColumn,
  type SortDirection,
} from "../molecules/job-question-group-table"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

export type { JobQuestionGroupSortColumn, SortDirection }

interface JobQuestionsListTemplateProps {
  // Data
  readonly groups: JobQuestionGroupWithCreatorDto[]

  // State
  readonly isLoading: boolean
  readonly canManageGroups: boolean

  // Filters
  readonly searchQuery: string

  // Sort
  readonly sortColumn: JobQuestionGroupSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: JobQuestionGroupSortColumn) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (itemsPerPage: number) => void

  // Delete modal state
  readonly groupToDelete: JobQuestionGroupWithCreatorDto | null
  readonly isDeleting: boolean

  // Handlers
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onCreateGroup: () => void
  readonly onEditGroup: (group: JobQuestionGroupWithCreatorDto) => void
  readonly onDeleteGroup: (group: JobQuestionGroupWithCreatorDto) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onClearFilters?: () => void
}

export function JobQuestionsListTemplate({
  groups,
  isLoading,
  canManageGroups,
  searchQuery,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  groupToDelete,
  isDeleting,
  onSearchChange,
  onSearch,
  onCreateGroup,
  onEditGroup,
  onDeleteGroup,
  onConfirmDelete,
  onCancelDelete,
  onClearFilters,
}: JobQuestionsListTemplateProps) {
  const t = useTranslations()

  // Use totalItems for determining if we should show filters (data exists in DB)
  const hasAnyGroups = totalItems > 0 || groups.length > 0
  const hasActiveFilters = searchQuery !== ""

  // Loading state - for subtle loading indicator (same for initial and refresh)
  const isRefreshing = isLoading

  // Helper to render content based on state
  function renderGroupsContent() {
    if (!hasAnyGroups && !hasActiveFilters && !isLoading) {
      return (
        <EmptyState
          icon={<HelpCircleIcon size="lg" />}
          title={t("jobQuestions.empty.title")}
          description={t("jobQuestions.empty.description")}
          action={
            canManageGroups
              ? { label: t("jobQuestions.create"), onClick: onCreateGroup }
              : undefined
          }
        />
      )
    }

    return (
      <JobQuestionGroupTable
        groups={groups}
        onEdit={onEditGroup}
        onDelete={onDeleteGroup}
        canManage={canManageGroups}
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
              <p className="text-gray-500">{t("jobQuestions.noResults")}</p>
              {onClearFilters && (
                <Button variant="ghost" onClick={onClearFilters} className="mt-2 text-purple-600">
                  {t("jobQuestions.clearFilters")}
                </Button>
              )}
            </div>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("jobQuestions.title")}
        subtitle={t("jobQuestions.subtitle")}
        actions={
          canManageGroups && (
            <Button onClick={onCreateGroup}>
              <PlusIcon size="sm" className="mr-2" />
              {t("jobQuestions.create")}
            </Button>
          )
        }
      />

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyGroups || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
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
      )}

      {/* Content */}
      {renderGroupsContent()}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!groupToDelete}
        onClose={onCancelDelete}
        title={t("jobQuestions.deleteConfirm.title")}
        size="sm"
      >
        <p className="mb-4 text-gray-600">{t("jobQuestions.deleteConfirm.message")}</p>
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
