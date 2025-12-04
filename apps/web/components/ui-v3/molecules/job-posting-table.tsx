"use client"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { ChevronIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "./card-container"

export type SortColumn = "title" | "status" | "department" | "locations" | "createdAt"
export type SortDirection = "asc" | "desc"

interface JobPostingTableProps {
  jobPostings: JobPostingSummaryDto[]
  onEdit: (jobPostingId: string) => void
  onDelete: (jobPosting: JobPostingSummaryDto) => void
  canManage: boolean
  sortColumn: SortColumn | null
  sortDirection: SortDirection
  onSort: (column: SortColumn) => void
}

export function JobPostingTable({
  jobPostings,
  onEdit,
  onDelete,
  canManage,
  sortColumn,
  sortDirection,
  onSort,
}: JobPostingTableProps) {
  const t = useTranslations()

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

  return (
    <CardContainer padding="sm" shadow="sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-gray-200">
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("title")}
              >
                <div className="flex items-center gap-1">
                  {t("jobPostings.table.title")}
                  {sortColumn === "title" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("status")}
              >
                <div className="flex items-center gap-1">
                  {t("jobPostings.table.status")}
                  {sortColumn === "status" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("department")}
              >
                <div className="flex items-center gap-1">
                  {t("jobPostings.table.department")}
                  {sortColumn === "department" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("locations")}
              >
                <div className="flex items-center gap-1">
                  {t("jobPostings.table.location")}
                  {sortColumn === "locations" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("createdAt")}
              >
                <div className="flex items-center gap-1">
                  {t("jobPostings.table.created")}
                  {sortColumn === "createdAt" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              {canManage && <TableHead align="right">{t("common.actions")}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobPostings.map((jobPosting) => {
              const status = statusConfig[jobPosting.status]
              return (
                <TableRow
                  key={jobPosting.id}
                  className="group cursor-pointer border-b border-gray-100 hover:bg-gray-50"
                  onClick={() => onEdit(jobPosting.id)}
                >
                  <TableCell>
                    <span className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
                      {jobPosting.title}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {jobPosting.department?.name || "-"}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm text-gray-500">
                    {getLocationsDisplay(jobPosting)}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {formatDate(jobPosting.createdAt)}
                  </TableCell>
                  {canManage && (
                    <TableCell align="right">
                      <div
                        className="flex items-center justify-end gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(jobPosting.id)}
                          className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title={t("common.edit")}
                        >
                          <EditIcon size="sm" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(jobPosting)}
                          className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          title={t("common.delete")}
                        >
                          <TrashIcon size="sm" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </CardContainer>
  )
}
