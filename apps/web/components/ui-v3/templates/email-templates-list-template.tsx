"use client"

import { useTranslations } from "@/lib/i18n"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"

import { Button } from "../atoms/button"
import { MailIcon, PlusIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { AddEmailTemplateCard, EmailTemplateCard } from "../molecules/email-template-card"
import {
  EmailTemplateTable,
  type EmailTemplateSortColumn,
  type SortDirection,
} from "../molecules/email-template-table"
import { EmptyState } from "../molecules/empty-state"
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

  // Highlight newly created/edited template
  readonly highlightedTemplateId?: string | null

  // Filters
  readonly searchQuery: string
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
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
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
  highlightedTemplateId,
  searchQuery,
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
  onSearch,
  onViewModeChange,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onConfirmDelete,
  onCancelDelete,
  onClearFilters,
}: EmailTemplatesListTemplateProps) {
  const t = useTranslations()

  // Use totalItems for determining if we should show filters (data exists in DB)
  const hasAnyTemplates = totalItems > 0 || templates.length > 0
  const hasActiveFilters = searchQuery !== ""

  // Loading state - for subtle loading indicator (same for initial and refresh)
  const isRefreshing = isLoading

  // Helper to render content based on state
  function renderTemplatesContent() {
    if (!hasAnyTemplates && !hasActiveFilters && !isLoading) {
      return (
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
      )
    }

    if (viewMode === "list") {
      return (
        <EmailTemplateTable
          templates={templates}
          onEdit={onEditTemplate}
          onDelete={onDeleteTemplate}
          canManage={canManageEmailTemplates}
          highlightedTemplateId={highlightedTemplateId}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
          isRefreshing={isRefreshing}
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
      )
    }

    return (
      <div
        className={
          isRefreshing ? "pointer-events-none opacity-50 transition-opacity duration-200" : ""
        }
      >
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
              isHighlighted={template.id === highlightedTemplateId}
            />
          ))}
        </div>
      </div>
    )
  }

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

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyTemplates || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                placeholder={t("common.search")}
                className="rounded-r-none border-r-0 sm:w-72"
              />
              <Button variant="default" onClick={onSearch} className="h-12 rounded-l-none">
                <SearchIcon size="sm" className="mr-2" />
                {t("common.search")}
              </Button>
            </div>
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {renderTemplatesContent()}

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
