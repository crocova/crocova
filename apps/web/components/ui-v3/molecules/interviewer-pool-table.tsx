"use client"

import { useTranslations } from "@/lib/i18n"
import type { InterviewerPoolWithDetailsDto, PoolSelectionMode } from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { EditIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

// Selection mode badge config
const SELECTION_MODE_CONFIG: Record<
  PoolSelectionMode,
  { variant: "info" | "success" | "warning" | "neutral"; icon: string }
> = {
  ROUND_ROBIN: { variant: "info", icon: "↻" },
  LOAD_BALANCED: { variant: "success", icon: "⚖" },
  RANDOM: { variant: "warning", icon: "🎲" },
  MANUAL: { variant: "neutral", icon: "👆" },
}

export type SortColumn =
  | "name"
  | "selectionMode"
  | "memberCount"
  | "availableMemberCount"
  | "openSlotsThisWeek"
  | "createdAt"
export type SortDirection = "asc" | "desc"

interface InterviewerPoolTableProps {
  readonly pools: InterviewerPoolWithDetailsDto[]
  readonly onView: (poolId: string) => void
  readonly onEdit: (poolId: string) => void
  readonly onDelete: (pool: InterviewerPoolWithDetailsDto) => void
  readonly canManage: boolean
  readonly highlightedPoolId?: string | null
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void
  readonly isRefreshing?: boolean
  readonly emptyState?: React.ReactNode
  // Pagination props
  readonly totalItems?: number
  readonly currentPage?: number
  readonly itemsPerPage?: number
  readonly onPageChange?: (page: number) => void
  readonly onItemsPerPageChange?: (itemsPerPage: number) => void
}

export function InterviewerPoolTable({
  pools,
  onView,
  onEdit,
  onDelete,
  canManage,
  highlightedPoolId,
  sortColumn,
  sortDirection,
  onSort,
  isRefreshing,
  emptyState,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: InterviewerPoolTableProps) {
  const t = useTranslations()

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const columns: DataTableColumn<InterviewerPoolWithDetailsDto>[] = [
    {
      key: "name",
      header: t("interviewerPools.table.name"),
      sortable: true,
      alwaysVisible: true,
      width: "200px",
      render: (pool) => (
        <span className="block truncate font-medium text-gray-900 transition-colors group-hover:text-purple-700">
          {pool.name}
        </span>
      ),
      exportValue: (pool) => pool.name,
    },
    {
      key: "selectionMode",
      header: t("interviewerPools.table.selectionMode"),
      sortable: true,
      width: "160px",
      render: (pool) => {
        const config = SELECTION_MODE_CONFIG[pool.selectionMode]
        return (
          <Badge variant={config.variant}>
            <span className="mr-1">{config.icon}</span>
            {t(`interviewerPools.selectionModes.${pool.selectionMode}`)}
          </Badge>
        )
      },
    },
    {
      key: "memberCount",
      header: t("interviewerPools.table.members"),
      sortable: true,
      width: "100px",
      render: (pool) => <span className="text-sm text-gray-500">{pool.memberCount}</span>,
    },
    {
      key: "availableMemberCount",
      header: t("interviewerPools.table.active"),
      sortable: true,
      width: "80px",
      render: (pool) => (
        <span className="text-sm font-medium text-green-600">{pool.availableMemberCount}</span>
      ),
    },
    {
      key: "openSlotsThisWeek",
      header: t("interviewerPools.table.thisWeek"),
      sortable: true,
      width: "320px",
      render: (pool) => (
        <span className="text-sm">
          <span className="font-medium text-amber-600">{pool.scheduledThisWeek}</span>
          <span className="text-gray-400"> {t("interviewerPools.reserved")} / </span>
          <span className="font-medium text-[#a800b7]">{pool.finishedThisWeek}</span>
          <span className="text-gray-400"> {t("interviewerPools.finished")} / </span>
          <span className="font-medium text-green-600">{pool.openSlotsThisWeek}</span>
          <span className="text-gray-400"> {t("interviewerPools.available")}</span>
        </span>
      ),
    },
    {
      key: "createdBy",
      header: t("interviewerPools.table.createdBy"),
      sortable: false,
      width: "180px",
      render: (pool) =>
        pool.creator ? (
          <div className="flex items-center gap-2">
            <Avatar
              src={pool.creator.image}
              fallback={pool.creator.name?.[0] || pool.creator.email[0]}
              size="sm"
            />
            <span className="truncate text-sm text-gray-500">
              {pool.creator.name || pool.creator.email}
            </span>
          </div>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        ),
    },
    {
      key: "createdAt",
      header: t("interviewerPools.table.created"),
      sortable: true,
      width: "120px",
      render: (pool) => <span className="text-sm text-gray-500">{formatDate(pool.createdAt)}</span>,
    },
  ]

  const renderActions = (pool: InterviewerPoolWithDetailsDto) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEdit(pool.id)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={t("common.edit")}
      >
        <EditIcon size="sm" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete(pool)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
        title={t("common.delete")}
      >
        <TrashIcon size="sm" />
      </Button>
    </>
  )

  return (
    <DataTable
      data={pools}
      columns={columns}
      getRowKey={(pool) => pool.id}
      tableId="interviewer-pools"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as SortColumn)}
      onRowClick={(pool) => onView(pool.id)}
      renderActions={canManage ? renderActions : undefined}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
      highlightedRowKey={highlightedPoolId ?? undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
    />
  )
}
