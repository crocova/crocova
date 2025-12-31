"use client"

import { useParams, useRouter } from "next/navigation"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { useTranslations } from "@/lib/i18n"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { EditIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type SortColumn =
  | "title"
  | "status"
  | "department"
  | "locations"
  | "applications"
  | "journey"
  | "createdAt"
export type SortDirection = "asc" | "desc"

interface JobPostingTableProps {
  readonly jobPostings: JobPostingSummaryDto[]
  readonly onEdit: (jobPostingId: string) => void
  readonly onDelete: (jobPosting: JobPostingSummaryDto) => void
  readonly canManage: boolean
  readonly highlightedJobPostingId?: string | null
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void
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

export function JobPostingTable({
  jobPostings,
  onEdit,
  onDelete,
  canManage,
  highlightedJobPostingId,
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
}: JobPostingTableProps) {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const notify = useNotification()

  const statusConfig: Record<
    JobPostingStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    DRAFT: { label: t("jobPostings.status.draft"), variant: "warning" },
    PUBLISHED: { label: t("jobPostings.status.published"), variant: "success" },
    CLOSED: { label: t("jobPostings.status.closed"), variant: "neutral" },
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getLocationsDisplay = (jobPosting: JobPostingSummaryDto) => {
    if (!jobPosting.locations || jobPosting.locations.length === 0) return "-"
    return jobPosting.locations
      .map((loc) => {
        const parts: string[] = []
        if (loc.cityName) parts.push(loc.cityName)
        if (loc.countryName) parts.push(loc.countryName)
        if (loc.isRemote) parts.push(t("jobPostings.form.remote"))
        return parts.join(", ")
      })
      .join(" | ")
  }

  const columns: DataTableColumn<JobPostingSummaryDto>[] = [
    {
      key: "title",
      header: t("jobPostings.table.title"),
      sortable: true,
      alwaysVisible: true,
      width: "220px",
      render: (job) => (
        <span className="block truncate font-medium text-gray-900 transition-colors group-hover:text-purple-700">
          {job.title}
        </span>
      ),
      exportValue: (job) => job.title,
    },
    {
      key: "status",
      header: t("jobPostings.table.status"),
      sortable: true,
      width: "127px",
      render: (job) => {
        const status = statusConfig[job.status]
        return <Badge variant={status.variant}>{status.label}</Badge>
      },
    },
    {
      key: "department",
      header: t("jobPostings.table.department"),
      sortable: true,
      width: "171px",
      render: (job) => <span className="text-sm text-gray-500">{job.department?.name || "-"}</span>,
    },
    {
      key: "locations",
      header: t("jobPostings.table.location"),
      sortable: true,
      width: "234px",
      className: "max-w-[234px] truncate",
      render: (job) => (
        <span className="block truncate text-sm text-gray-500">{getLocationsDisplay(job)}</span>
      ),
    },
    {
      key: "applications",
      header: t("jobPostings.table.applications"),
      sortable: true,
      width: "137px",
      render: (job) => <span className="text-sm text-gray-500">{job.applicationCount ?? 0}</span>,
    },
    {
      key: "journey",
      header: t("jobPostings.table.journey"),
      sortable: true,
      width: "383px",
      render: (job) => (
        <span className="block truncate text-sm text-gray-500">
          {job.journey ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                router.push(`/${locale}/dashboard/journeys/${job.journey!.id}/edit`)
              }}
              className="h-auto max-w-full truncate p-0 text-purple-600 hover:bg-transparent hover:text-purple-800 hover:underline"
            >
              {job.journey.name}
            </Button>
          ) : (
            "-"
          )}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: t("jobPostings.table.created"),
      sortable: true,
      width: "167px",
      render: (job) => <span className="text-sm text-gray-500">{formatDate(job.createdAt)}</span>,
    },
  ]

  const renderActions = (job: JobPostingSummaryDto) => (
    <>
      {job.status === "PUBLISHED" && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const publicUrl = `${window.location.origin}/${locale}/jobs/${job.id}`
              navigator.clipboard.writeText(publicUrl)
              notify.success(t("jobPostings.actions.linkCopied"))
            }}
            className="flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            title={t("jobPostings.actions.copyLink")}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
              />
            </svg>
            <span className="text-xs">{t("jobPostings.actions.copyLink")}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const publicUrl = `${window.location.origin}/${locale}/jobs/${job.id}`
              window.open(publicUrl, "_blank")
            }}
            className="flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            title={t("jobPostings.actions.openLink")}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            <span className="text-xs">{t("jobPostings.actions.openLink")}</span>
          </Button>
          <div className="mx-0.5 h-4 w-px bg-gray-200" />
        </>
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEdit(job.id)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={t("common.edit")}
      >
        <EditIcon size="sm" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete(job)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
        title={t("common.delete")}
      >
        <TrashIcon size="sm" />
      </Button>
    </>
  )

  return (
    <DataTable
      data={jobPostings}
      columns={columns}
      getRowKey={(job) => job.id}
      tableId="job-postings"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as SortColumn)}
      onRowClick={(job) => onEdit(job.id)}
      renderActions={canManage ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
      highlightedRowKey={highlightedJobPostingId ?? undefined}
    />
  )
}
