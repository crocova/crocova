"use client"

import type { JobQuestionGroupWithCreatorDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { EditIcon, LayersIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type JobQuestionGroupSortColumn = "name" | "questionCount" | "createdAt"
export type SortDirection = "asc" | "desc"

interface JobQuestionGroupTableProps {
  readonly groups: JobQuestionGroupWithCreatorDto[]
  readonly onEdit: (group: JobQuestionGroupWithCreatorDto) => void
  readonly onDelete: (group: JobQuestionGroupWithCreatorDto) => void
  readonly canManage: boolean
  readonly sortColumn: JobQuestionGroupSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: JobQuestionGroupSortColumn) => void
  // Pagination props
  readonly totalItems?: number
  readonly currentPage?: number
  readonly itemsPerPage?: number
  readonly onPageChange?: (page: number) => void
  readonly onItemsPerPageChange?: (itemsPerPage: number) => void
  // Loading state
  readonly isRefreshing?: boolean
  // Empty state
  readonly emptyState?: React.ReactNode
}

export function JobQuestionGroupTable({
  groups,
  onEdit,
  onDelete,
  canManage,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  isRefreshing,
  emptyState,
}: JobQuestionGroupTableProps) {
  const t = useTranslations()

  const formatDate = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date)
    // Use browser's default locale for consistent i18n formatting
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const columns: DataTableColumn<JobQuestionGroupWithCreatorDto>[] = [
    {
      key: "name",
      header: t("jobQuestions.groupName"),
      sortable: true,
      alwaysVisible: true,
      width: "280px",
      render: (group) => (
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-purple-50 text-purple-500">
            <LayersIcon size="sm" />
          </span>
          <div className="min-w-0">
            <span className="block truncate font-medium text-gray-900 transition-colors group-hover:text-purple-700">
              {group.name}
            </span>
            {group.description && (
              <span className="block max-w-[200px] truncate text-xs text-gray-500">
                {group.description}
              </span>
            )}
          </div>
        </div>
      ),
      exportValue: (group) => group.name,
    },
    {
      key: "questionCount",
      header: t("jobQuestions.questionsLabel"),
      sortable: true,
      width: "150px",
      render: (group) => (
        <Badge variant="info">
          {t("jobQuestions.questionsCount", { count: group.questionCount })}
        </Badge>
      ),
    },
    {
      key: "description",
      header: t("jobQuestions.description"),
      sortable: false,
      width: "300px",
      render: (group) => (
        <span className="line-clamp-1 text-sm text-gray-600">
          {group.description || <span className="text-gray-400 italic">-</span>}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: t("jobQuestions.createdAt"),
      sortable: true,
      width: "200px",
      render: (group) => (
        <span className="text-sm text-gray-500">{formatDate(group.createdAt)}</span>
      ),
    },
  ]

  const renderActions = (group: JobQuestionGroupWithCreatorDto) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEdit(group)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={t("common.edit")}
      >
        <EditIcon size="sm" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete(group)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
        title={t("common.delete")}
      >
        <TrashIcon size="sm" />
      </Button>
    </>
  )

  return (
    <DataTable
      data={groups}
      columns={columns}
      getRowKey={(group) => group.id}
      tableId="job-question-groups"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as JobQuestionGroupSortColumn)}
      onRowClick={(group) => onEdit(group)}
      renderActions={canManage ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
    />
  )
}
