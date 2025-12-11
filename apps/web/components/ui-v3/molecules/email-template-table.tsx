"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { ChevronIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "./card-container"

export type EmailTemplateSortColumn =
  | "name"
  | "subject"
  | "category"
  | "status"
  | "usageCount"
  | "lastSentAt"
  | "createdAt"
export type SortDirection = "asc" | "desc"

interface EmailTemplateTableProps {
  readonly templates: EmailTemplateWithDetailsDto[]
  readonly onEdit: (templateId: string) => void
  readonly onDelete: (template: EmailTemplateWithDetailsDto) => void
  readonly canManage: boolean
  readonly sortColumn: EmailTemplateSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: EmailTemplateSortColumn) => void
}

export function EmailTemplateTable({
  templates,
  onEdit,
  onDelete,
  canManage,
  sortColumn,
  sortDirection,
  onSort,
}: EmailTemplateTableProps) {
  const t = useTranslations()

  const statusConfig: Record<
    TemplateStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    [TemplateStatus.DRAFT]: { label: t("emailTemplates.status.draft"), variant: "warning" },
    [TemplateStatus.PUBLISHED]: {
      label: t("emailTemplates.status.published"),
      variant: "success",
    },
    [TemplateStatus.ARCHIVED]: {
      label: t("emailTemplates.status.archived"),
      variant: "neutral",
    },
  }

  const categoryConfig: Record<TemplateCategory, { label: string; color: string }> = {
    [TemplateCategory.WELCOME]: {
      label: t("emailTemplates.categories.welcome"),
      color: "bg-blue-100 text-blue-700",
    },
    [TemplateCategory.FOLLOW_UP]: {
      label: t("emailTemplates.categories.followUp"),
      color: "bg-purple-100 text-purple-700",
    },
    [TemplateCategory.REMINDER]: {
      label: t("emailTemplates.categories.reminder"),
      color: "bg-amber-100 text-amber-700",
    },
    [TemplateCategory.CONFIRMATION]: {
      label: t("emailTemplates.categories.confirmation"),
      color: "bg-green-100 text-green-700",
    },
    [TemplateCategory.REJECTION]: {
      label: t("emailTemplates.categories.rejection"),
      color: "bg-red-100 text-red-700",
    },
    [TemplateCategory.INTERVIEW_INVITATION]: {
      label: t("emailTemplates.categories.interviewInvitation"),
      color: "bg-indigo-100 text-indigo-700",
    },
    [TemplateCategory.CUSTOM]: {
      label: t("emailTemplates.categories.custom"),
      color: "bg-gray-100 text-gray-700",
    },
  }

  const formatDate = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date)
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const truncateText = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + "..."
  }

  return (
    <CardContainer padding="sm" shadow="sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-gray-200">
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("name")}
              >
                <div className="flex items-center gap-1">
                  {t("emailTemplates.table.name")}
                  {sortColumn === "name" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("subject")}
              >
                <div className="flex items-center gap-1">
                  {t("emailTemplates.table.subject")}
                  {sortColumn === "subject" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("category")}
              >
                <div className="flex items-center gap-1">
                  {t("emailTemplates.form.category")}
                  {sortColumn === "category" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("status")}
              >
                <div className="flex items-center gap-1">
                  {t("emailTemplates.form.status")}
                  {sortColumn === "status" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                align="center"
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("usageCount")}
              >
                <div className="flex items-center justify-center gap-1">
                  {t("emailTemplates.stats.usageCount")}
                  {sortColumn === "usageCount" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("lastSentAt")}
              >
                <div className="flex items-center gap-1">
                  {t("emailTemplates.stats.lastSent")}
                  {sortColumn === "lastSentAt" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:bg-gray-50"
                onClick={() => onSort("createdAt")}
              >
                <div className="flex items-center gap-1">
                  {t("emailTemplates.table.created")}
                  {sortColumn === "createdAt" && (
                    <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                  )}
                </div>
              </TableHead>
              {canManage && <TableHead align="right">{t("common.actions")}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.map((template) => {
              const status = statusConfig[template.status as TemplateStatus]
              const category = categoryConfig[template.category as TemplateCategory]
              return (
                <TableRow
                  key={template.id}
                  className="group cursor-pointer border-b border-gray-100 hover:bg-gray-50"
                  onClick={() => onEdit(template.id)}
                >
                  <TableCell>
                    <span className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
                      {template.name}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {truncateText(template.subject, 40)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
                        category.color
                      )}
                    >
                      {category.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell align="center">
                    <span className="font-semibold text-gray-900">{template.usageCount}</span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {template.lastSentAt
                      ? formatDate(template.lastSentAt)
                      : t("emailTemplates.stats.neverSent")}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {formatDate(template.createdAt)}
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
                          onClick={() => onEdit(template.id)}
                          className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title={t("common.edit")}
                        >
                          <EditIcon size="sm" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(template)}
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
