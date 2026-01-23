"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"
import type { JourneyStatus } from "@/types/journey"
import { JOURNEY_STATUS_META, TRIGGER_TYPE_META } from "@/types/journey"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import {
  BellIcon,
  BriefcaseIcon,
  EditIcon,
  ExecutionIcon,
  LayersIcon,
  RotateCcwIcon,
  TrashIcon,
  TriggerIcon,
} from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"
import type { JourneySummary } from "./journey-card"

export type JourneySortColumn = "name" | "status" | "triggerType" | "stepsCount" | "createdAt"
export type SortDirection = "asc" | "desc"

interface JourneyTableProps {
  readonly journeys: JourneySummary[]
  readonly onView: (journeyId: string) => void
  readonly onEdit: (journeyId: string) => void
  readonly onDelete: (journey: JourneySummary) => void
  readonly onRestore?: (journey: JourneySummary) => void
  readonly canManage: boolean
  readonly sortColumn?: JourneySortColumn | null
  readonly sortDirection?: SortDirection
  readonly onSort?: (column: JourneySortColumn) => void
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
  // Highlight newly created/edited journey
  readonly highlightedJourneyId?: string | null
}

const statusVariantMap: Record<JourneyStatus, "success" | "warning" | "error" | "neutral"> = {
  DRAFT: "warning",
  ACTIVE: "success",
  PAUSED: "neutral",
  ARCHIVED: "neutral",
}

export function JourneyTable({
  journeys,
  onView,
  onEdit,
  onDelete,
  onRestore,
  canManage,
  sortColumn,
  sortDirection = "desc",
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  isRefreshing,
  emptyState,
  highlightedJourneyId,
}: JourneyTableProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const columns: DataTableColumn<JourneySummary>[] = [
    {
      key: "name",
      header: t("journeys.columns.name"),
      sortable: true,
      alwaysVisible: true,
      width: "322px",
      render: (journey) => (
        <div className="min-w-0">
          <span className="block font-medium text-gray-900 transition-colors group-hover:text-purple-700">
            {journey.name}
          </span>
          {journey.description && (
            <span className="block truncate text-sm text-gray-500">{journey.description}</span>
          )}
        </div>
      ),
      exportValue: (journey) => journey.name,
    },
    {
      key: "status",
      header: t("journeys.columns.status"),
      sortable: true,
      width: "150px",
      render: (journey) => {
        const statusMeta = JOURNEY_STATUS_META[journey.status]
        return <Badge variant={statusVariantMap[journey.status]}>{statusMeta.label}</Badge>
      },
    },
    {
      key: "triggerType",
      header: t("journeys.columns.trigger"),
      sortable: true,
      width: "230px",
      render: (journey) => {
        const triggerMeta = TRIGGER_TYPE_META[journey.triggerType]
        return (
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <TriggerIcon size="xs" className="text-purple-500" />
            <span>{triggerMeta.label}</span>
          </div>
        )
      },
    },
    {
      key: "stepsCount",
      header: t("journeys.columns.steps"),
      sortable: true,
      width: "88px",
      render: (journey) => (
        <div className="flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <LayersIcon size="xs" className="text-blue-500" />
          <span>{journey.stepsCount}</span>
        </div>
      ),
    },
    {
      key: "notifications",
      header: t("journeys.columns.notifications"),
      width: "131px",
      render: (journey) => (
        <div className="flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <BellIcon size="xs" className="text-amber-500" />
          <span>{journey.notificationCount}</span>
        </div>
      ),
    },
    {
      key: "executions",
      header: t("journeys.columns.executions"),
      width: "107px",
      render: (journey) => (
        <div className="flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <ExecutionIcon size="xs" className="text-cyan-500" />
          <span>{journey.executionCount}</span>
        </div>
      ),
    },
    {
      key: "jobPostings",
      header: t("journeys.columns.jobPostings"),
      width: "324px",
      className: "max-w-[324px]",
      render: (journey) => {
        if (journey.jobPostings.length === 0) {
          return <span className="text-sm text-gray-400">—</span>
        }
        return (
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <BriefcaseIcon size="xs" className="shrink-0 text-green-500" />
            {journey.jobPostings.length === 1 ? (
              <Link
                href={`/${locale}/jobs/${journey.jobPostings[0].id}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="truncate text-gray-600 hover:text-purple-600 hover:underline"
              >
                {journey.jobPostings[0].title}
              </Link>
            ) : (
              <span className="truncate">
                {journey.jobPostings.length} {t("journeys.positions")}
              </span>
            )}
          </div>
        )
      },
    },
    {
      key: "createdAt",
      header: t("journeys.columns.created"),
      sortable: true,
      width: "230px",
      render: (journey) => (
        <div className="text-sm text-gray-500">
          <div>{formatDate(journey.createdAt)}</div>
          {new Date(journey.updatedAt).getTime() !== new Date(journey.createdAt).getTime() && (
            <div className="text-xs text-gray-400">
              {t("journeys.updated")} {formatDate(journey.updatedAt)}
            </div>
          )}
        </div>
      ),
    },
  ]

  const renderActions = (journey: JourneySummary) => (
    <>
      {journey.status === "ARCHIVED" ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRestore?.(journey)}
          className="rounded-sm p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
          title={t("journeys.actions.restore")}
        >
          <RotateCcwIcon size="sm" />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(journey.id)}
          className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          title={t("common.edit")}
        >
          <EditIcon size="sm" />
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete(journey)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
        title={t("common.delete")}
      >
        <TrashIcon size="sm" />
      </Button>
    </>
  )

  return (
    <DataTable
      data={journeys}
      columns={columns}
      getRowKey={(journey) => journey.id}
      tableId="journeys"
      sortColumn={sortColumn ?? undefined}
      sortDirection={sortDirection}
      onSort={onSort ? (column) => onSort(column as JourneySortColumn) : undefined}
      onRowClick={(journey) => onView(journey.id)}
      renderActions={canManage ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
      highlightedRowKey={highlightedJourneyId ?? undefined}
    />
  )
}
