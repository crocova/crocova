"use client"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { ChevronIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "./card-container"

export type SortColumn =
  | "title"
  | "status"
  | "department"
  | "location"
  | "applicantCount"
  | "createdAt"
export type SortDirection = "asc" | "desc"

interface JobPostingTableProps {
  jobPostings: JourneyWithDetailsDto[]
  onEdit: (jobPostingId: string) => void
  onDelete: (jobPosting: JourneyWithDetailsDto) => void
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
    JourneyStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    DRAFT: { label: t("jobPostings.status.draft"), variant: "warning" },
    PUBLISHED: { label: t("jobPostings.status.published"), variant: "success" },
    CLOSED: { label: t("jobPostings.status.closed"), variant: "neutral" },
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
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
                onClick={() => onSort("location")}
              >
                <div className="flex items-center gap-1">
                  {t("jobPostings.table.location")}
                  {sortColumn === "location" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                align="center"
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("applicantCount")}
              >
                <div className="flex items-center justify-center gap-1">
                  {t("jobPostings.applicants")}
                  {sortColumn === "applicantCount" && (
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
                    {jobPosting.department || "-"}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {jobPosting.location || "-"}
                  </TableCell>
                  <TableCell align="center">
                    <span className="font-semibold text-gray-900">{jobPosting.applicantCount}</span>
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
