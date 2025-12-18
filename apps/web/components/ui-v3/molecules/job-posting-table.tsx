"use client"

import { useParams, useRouter } from "next/navigation"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { useTranslations } from "@/lib/i18n"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { ChevronIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "./card-container"

export type SortColumn = "title" | "status" | "department" | "locations" | "createdAt"
export type SortDirection = "asc" | "desc"

interface JobPostingTableProps {
  readonly jobPostings: JobPostingSummaryDto[]
  readonly onEdit: (jobPostingId: string) => void
  readonly onDelete: (jobPosting: JobPostingSummaryDto) => void
  readonly canManage: boolean
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void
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
              <TableHead>{t("jobPostings.table.applications")}</TableHead>
              <TableHead>{t("jobPostings.table.journey")}</TableHead>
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
                    {jobPosting.applicationCount ?? 0}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {jobPosting.journey ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/${locale}/dashboard/journeys/${jobPosting.journey!.id}/edit`)
                        }}
                        className="h-auto p-0 text-purple-600 hover:bg-transparent hover:text-purple-800 hover:underline"
                      >
                        {jobPosting.journey.name}
                      </Button>
                    ) : (
                      "-"
                    )}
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
                        {/* Copy/Open actions for PUBLISHED only */}
                        {jobPosting.status === "PUBLISHED" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPosting.id}`
                                navigator.clipboard.writeText(publicUrl)
                                notify.success(t("jobPostings.actions.linkCopied"))
                              }}
                              className="flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                              title={t("jobPostings.actions.copyLink")}
                            >
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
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
                                const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPosting.id}`
                                window.open(publicUrl, "_blank")
                              }}
                              className="flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                              title={t("jobPostings.actions.openLink")}
                            >
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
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
