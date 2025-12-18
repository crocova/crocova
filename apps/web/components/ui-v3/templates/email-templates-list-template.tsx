"use client"

import { useTranslations } from "@/lib/i18n"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

import { Button } from "../atoms/button"
import { MailIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Select } from "../atoms/select"
import { AddEmailTemplateCard, EmailTemplateCard } from "../molecules/email-template-card"
import {
  EmailTemplateTable,
  type EmailTemplateSortColumn,
  type SortDirection,
} from "../molecules/email-template-table"
import { EmptyState } from "../molecules/empty-state"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type { EmailTemplateSortColumn, SortDirection }

interface EmailTemplatesListTemplateProps {
  // Data
  readonly templates: EmailTemplateWithDetailsDto[]

  // State
  readonly isLoading: boolean
  readonly canManageEmailTemplates: boolean

  // Filters
  readonly searchQuery: string
  readonly statusFilter: TemplateStatus | "ALL"
  readonly categoryFilter: TemplateCategory | "ALL"
  readonly viewMode: ViewMode

  // Sort
  readonly sortColumn: EmailTemplateSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: EmailTemplateSortColumn) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (itemsPerPage: number) => void

  // Delete modal state
  readonly templateToDelete: EmailTemplateWithDetailsDto | null
  readonly isDeleting: boolean

  // Handlers
  readonly onSearchChange: (query: string) => void
  readonly onStatusFilterChange: (status: TemplateStatus | "ALL") => void
  readonly onCategoryFilterChange: (category: TemplateCategory | "ALL") => void
  readonly onViewModeChange: (mode: ViewMode) => void
  readonly onCreateTemplate: () => void
  readonly onEditTemplate: (templateId: string) => void
  readonly onDeleteTemplate: (template: EmailTemplateWithDetailsDto) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onClearFilters?: () => void
}

export function EmailTemplatesListTemplate({
  templates,
  isLoading,
  canManageEmailTemplates,
  searchQuery,
  statusFilter,
  categoryFilter,
  viewMode,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  templateToDelete,
  isDeleting,
  onSearchChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onViewModeChange,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onConfirmDelete,
  onCancelDelete,
  onClearFilters,
}: EmailTemplatesListTemplateProps) {
  const t = useTranslations()

  const statusFilterOptions = [
    { value: "ALL", label: t("common.all") },
    { value: TemplateStatus.DRAFT, label: t("emailTemplates.status.draft") },
    { value: TemplateStatus.PUBLISHED, label: t("emailTemplates.status.published") },
    { value: TemplateStatus.ARCHIVED, label: t("emailTemplates.status.archived") },
  ]

  const categoryFilterOptions = [
    { value: "ALL", label: t("common.all") },
    { value: TemplateCategory.WELCOME, label: t("emailTemplates.categories.welcome") },
    { value: TemplateCategory.FOLLOW_UP, label: t("emailTemplates.categories.followUp") },
    { value: TemplateCategory.REMINDER, label: t("emailTemplates.categories.reminder") },
    {
      value: TemplateCategory.CONFIRMATION,
      label: t("emailTemplates.categories.confirmation"),
    },
    { value: TemplateCategory.REJECTION, label: t("emailTemplates.categories.rejection") },
    {
      value: TemplateCategory.INTERVIEW_INVITATION,
      label: t("emailTemplates.categories.interviewInvitation"),
    },
    { value: TemplateCategory.CUSTOM, label: t("emailTemplates.categories.custom") },
  ]

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <LoadingSkeleton
          variant={viewMode === "list" ? "table" : "card"}
          count={viewMode === "list" ? 5 : 3}
        />
      </div>
    )
  }

  // Use totalItems for determining if we should show filters (data exists in DB)
  const hasAnyTemplates = totalItems > 0 || templates.length > 0
  const hasActiveFilters = searchQuery !== "" || statusFilter !== "ALL" || categoryFilter !== "ALL"

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("emailTemplates.title")}
        subtitle={t("emailTemplates.subtitle")}
        actions={
          canManageEmailTemplates && (
            <Button onClick={onCreateTemplate}>
              <PlusIcon size="sm" className="mr-2" />
              {t("emailTemplates.create")}
            </Button>
          )
        }
      />

      {/* Filters - show when we have data or active filters */}
      {(hasAnyTemplates || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("common.search")}
              className="sm:max-w-xs"
            />
            <Select
              options={categoryFilterOptions}
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value as TemplateCategory | "ALL")}
              className="sm:max-w-xs"
            />
            <Select
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as TemplateStatus | "ALL")}
              className="sm:max-w-xs"
            />
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {!hasAnyTemplates && !hasActiveFilters ? (
        <EmptyState
          icon={<MailIcon size="lg" />}
          title={t("emailTemplates.noTemplates")}
          description={t("emailTemplates.noTemplatesDescription")}
          action={
            canManageEmailTemplates
              ? { label: t("emailTemplates.create"), onClick: onCreateTemplate }
              : undefined
          }
        />
      ) : viewMode === "list" ? (
        <EmailTemplateTable
          templates={templates}
          onEdit={onEditTemplate}
          onDelete={onDeleteTemplate}
          canManage={canManageEmailTemplates}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
          emptyState={
            hasActiveFilters ? (
              <div className="text-center">
                <p className="text-gray-500">{t("emailTemplates.noResults")}</p>
                <Button variant="ghost" onClick={onClearFilters} className="mt-2 text-purple-600">
                  {t("emailTemplates.clearFilters")}
                </Button>
              </div>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Card */}
          {canManageEmailTemplates && <AddEmailTemplateCard onClick={onCreateTemplate} />}

          {/* No results message for card view */}
          {templates.length === 0 && hasActiveFilters && (
            <div className="col-span-full py-12 text-center">
              <p className="text-gray-500">{t("emailTemplates.noResults")}</p>
              <Button variant="ghost" onClick={onClearFilters} className="mt-2 text-purple-600">
                {t("emailTemplates.clearFilters")}
              </Button>
            </div>
          )}

          {/* Template Cards */}
          {templates.map((template) => (
            <EmailTemplateCard
              key={template.id}
              template={template}
              onEdit={() => onEditTemplate(template.id)}
              onDelete={() => onDeleteTemplate(template)}
              canManage={canManageEmailTemplates}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!templateToDelete}
        onClose={onCancelDelete}
        title={t("emailTemplates.delete")}
        size="sm"
      >
        <p className="mb-4 text-gray-600">
          {t("emailTemplates.deleteConfirmStart")}{" "}
          <span className="font-semibold">{templateToDelete?.name}</span>
          {t("emailTemplates.deleteConfirmEnd")}
        </p>
        {templateToDelete && (templateToDelete.usageCount ?? 0) > 0 && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            {t("emailTemplates.deleteWarningUsage", { count: templateToDelete.usageCount ?? 0 })}
          </div>
        )}
        <ModalFooter>
          <Button variant="outline" onClick={onCancelDelete} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="default"
            onClick={onConfirmDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? t("common.deleting") : t("emailTemplates.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
