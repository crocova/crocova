"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { EditIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type EmailTemplateSortColumn =
  | "name"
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
  readonly highlightedTemplateId?: string | null
  readonly sortColumn: EmailTemplateSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: EmailTemplateSortColumn) => void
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

export function EmailTemplateTable({
  templates,
  onEdit,
  onDelete,
  canManage,
  highlightedTemplateId,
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

  const columns: DataTableColumn<EmailTemplateWithDetailsDto>[] = [
    {
      key: "name",
      header: t("emailTemplates.table.name"),
      sortable: true,
      alwaysVisible: true,
      width: "301px",
      render: (template) => (
        <span className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
          {template.name}
        </span>
      ),
      exportValue: (template) => template.name,
    },
    {
      key: "category",
      header: t("emailTemplates.form.category"),
      sortable: true,
      width: "240px",
      render: (template) => {
        const category = categoryConfig[template.category as TemplateCategory]
        return (
          <span
            className={cn(
              "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
              category.color
            )}
          >
            {category.label}
          </span>
        )
      },
    },
    {
      key: "status",
      header: t("emailTemplates.form.status"),
      sortable: true,
      width: "194px",
      render: (template) => {
        const status = statusConfig[template.status as TemplateStatus]
        return <Badge variant={status.variant}>{status.label}</Badge>
      },
    },
    {
      key: "usageCount",
      header: t("emailTemplates.table.usage"),
      sortable: true,
      width: "150px",
      render: (template) => (
        <span className="font-semibold text-gray-900">{template.usageCount}</span>
      ),
    },
    {
      key: "lastSentAt",
      header: t("emailTemplates.table.lastSent"),
      sortable: true,
      width: "174px",
      render: (template) => (
        <span className="text-sm text-gray-500">
          {template.lastSentAt
            ? formatDate(template.lastSentAt)
            : t("emailTemplates.stats.neverSent")}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: t("emailTemplates.table.created"),
      sortable: true,
      width: "545px",
      render: (template) => (
        <span className="text-sm text-gray-500">{formatDate(template.createdAt)}</span>
      ),
    },
  ]

  const renderActions = (template: EmailTemplateWithDetailsDto) => (
    <>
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
    </>
  )

  return (
    <DataTable
      data={templates}
      columns={columns}
      getRowKey={(template) => template.id}
      tableId="email-templates"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as EmailTemplateSortColumn)}
      onRowClick={(template) => onEdit(template.id)}
      renderActions={canManage ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
      highlightedRowKey={highlightedTemplateId ?? undefined}
    />
  )
}
