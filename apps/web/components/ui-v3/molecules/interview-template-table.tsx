"use client"

import { useLocale, useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewFormat, InterviewTemplateWithDetailsDto } from "@/types/interview-template"

import { Button } from "../atoms/button"
import { CopyIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type InterviewTemplateSortColumn =
  | "name"
  | "format"
  | "duration"
  | "usageCount"
  | "createdAt"
export type SortDirection = "asc" | "desc"

// Format badge colors
const FORMAT_STYLES: Record<InterviewFormat, { bg: string; text: string; icon: string }> = {
  VIDEO_CALL: { bg: "bg-blue-100", text: "text-blue-700", icon: "📹" },
  PHONE: { bg: "bg-green-100", text: "text-green-700", icon: "📞" },
  IN_PERSON: { bg: "bg-amber-100", text: "text-amber-700", icon: "🏢" },
}

interface InterviewTemplateTableProps {
  readonly templates: InterviewTemplateWithDetailsDto[]
  readonly onView: (templateId: string) => void
  readonly onEdit: (templateId: string) => void
  readonly onDelete: (template: InterviewTemplateWithDetailsDto) => void
  readonly onDuplicate: (template: InterviewTemplateWithDetailsDto) => void
  readonly canManage: boolean
  readonly highlightedTemplateId?: string | null
  readonly sortColumn: InterviewTemplateSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: InterviewTemplateSortColumn) => void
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

export function InterviewTemplateTable({
  templates,
  onView,
  onEdit,
  onDelete,
  onDuplicate,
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
}: InterviewTemplateTableProps) {
  const t = useTranslations()
  const locale = useLocale()

  const formatDate = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date)
    return d.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const columns: DataTableColumn<InterviewTemplateWithDetailsDto>[] = [
    {
      key: "name",
      header: t("interviewTemplates.table.name"),
      sortable: true,
      alwaysVisible: true,
      width: "300px",
      render: (template) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-purple-100 text-sm font-bold text-[#a800b7]">
            {template.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <span className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
              {template.name}
            </span>
            {template.description && (
              <p className="max-w-xs truncate text-sm text-gray-500">{template.description}</p>
            )}
          </div>
        </div>
      ),
      exportValue: (template) => template.name,
    },
    {
      key: "format",
      header: t("interviewTemplates.table.format"),
      sortable: true,
      width: "180px",
      render: (template) => {
        const style = FORMAT_STYLES[template.format]
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
              style.bg,
              style.text
            )}
          >
            <span>{style.icon}</span>
            {t(`interviewTemplates.formats.${template.format}`)}
          </span>
        )
      },
      exportValue: (template) => template.format,
    },
    {
      key: "duration",
      header: t("interviewTemplates.table.duration"),
      sortable: true,
      width: "120px",
      render: (template) => (
        <span className="text-sm text-gray-600">
          {t("interviewTemplates.table.durationMinutes", { count: template.duration })}
        </span>
      ),
      exportValue: (template) =>
        t("interviewTemplates.table.durationMinutes", { count: template.duration }),
    },
    {
      key: "interviewerCount",
      header: t("interviewTemplates.table.interviewers"),
      sortable: false,
      width: "140px",
      render: (template) => {
        const label =
          template.interviewerCount === 1
            ? t("interviewTemplates.table.oneOnOne")
            : t("interviewTemplates.table.panel", { count: template.interviewerCount })
        return (
          <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
            {label}
          </span>
        )
      },
      exportValue: (template) =>
        template.interviewerCount === 1
          ? t("interviewTemplates.table.oneOnOne")
          : t("interviewTemplates.table.panel", { count: template.interviewerCount }),
    },
    {
      key: "usageCount",
      header: t("interviewTemplates.table.usage"),
      sortable: true,
      width: "130px",
      render: (template) =>
        template.usageCount > 0 ? (
          <span className="text-sm font-medium text-purple-600">
            {t("interviewTemplates.usageCount", { count: template.usageCount })}
          </span>
        ) : (
          <span className="text-sm text-gray-400">{t("interviewTemplates.notUsed")}</span>
        ),
      exportValue: (template) => template.usageCount.toString(),
    },
    {
      key: "createdAt",
      header: t("interviewTemplates.table.created"),
      sortable: true,
      width: "150px",
      render: (template) => (
        <span className="text-sm text-gray-500">{formatDate(template.createdAt)}</span>
      ),
      exportValue: (template) => formatDate(template.createdAt),
    },
  ]

  const renderActions = (template: InterviewTemplateWithDetailsDto) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation()
          onDuplicate(template)
        }}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={t("interviewTemplates.duplicate")}
      >
        <CopyIcon size="sm" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation()
          onEdit(template.id)
        }}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={t("common.edit")}
      >
        <EditIcon size="sm" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation()
          onDelete(template)
        }}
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
      tableId="interview-templates"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as InterviewTemplateSortColumn)}
      onRowClick={(template) => onView(template.id)}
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
