"use client"

import { useTranslations } from "@/lib/i18n"
import type { InterviewFormat, InterviewTemplateWithDetailsDto } from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { CopyIcon, EditIcon, LayersIcon, PlusIcon, SearchIcon, TrashIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import {
  InterviewTemplateTable,
  type InterviewTemplateSortColumn,
  type SortDirection,
} from "../molecules/interview-template-table"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type SortColumn = InterviewTemplateSortColumn
export { type SortDirection }
export type { ViewMode }

// Format badge colors
const FORMAT_STYLES: Record<InterviewFormat, { bg: string; text: string; icon: string }> = {
  VIDEO_CALL: { bg: "bg-blue-100", text: "text-blue-700", icon: "📹" },
  PHONE: { bg: "bg-green-100", text: "text-green-700", icon: "📞" },
  IN_PERSON: { bg: "bg-amber-100", text: "text-amber-700", icon: "🏢" },
}

interface InterviewTemplatesListTemplateProps {
  // Data
  readonly templates: InterviewTemplateWithDetailsDto[]

  // State
  readonly isLoading: boolean
  readonly canManageTemplates: boolean

  // View mode
  readonly viewMode: ViewMode
  readonly onViewModeChange: (mode: ViewMode) => void

  // Search
  readonly searchQuery: string
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onClearFilters?: () => void

  // Sort (for list view)
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (itemsPerPage: number) => void

  // Highlight newly created/edited template
  readonly highlightedTemplateId?: string | null

  // Delete modal state
  readonly templateToDelete: InterviewTemplateWithDetailsDto | null
  readonly isDeleting: boolean

  // Handlers
  readonly onCreateTemplate: () => void
  readonly onViewTemplate: (templateId: string) => void
  readonly onEditTemplate: (templateId: string) => void
  readonly onDeleteTemplate: (template: InterviewTemplateWithDetailsDto) => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onDuplicateTemplate: (template: InterviewTemplateWithDetailsDto) => void
}

function FormatBadge({ format }: { readonly format: InterviewFormat }) {
  const t = useTranslations()
  const style = FORMAT_STYLES[format]

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${style.bg} ${style.text}`}
    >
      <span>{style.icon}</span>
      {t(`interviewTemplates.formats.${format}`)}
    </span>
  )
}

function DurationBadge({ duration }: { readonly duration: number }) {
  return (
    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
      {duration} min
    </span>
  )
}

function InterviewerCountBadge({ count }: { readonly count: number }) {
  const label = count === 1 ? "1:1" : `Panel (${count})`
  return (
    <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
      {label}
    </span>
  )
}

function TemplateCard({
  template,
  canManage,
  isHighlighted,
  onView,
  onEdit,
  onDelete,
  onDuplicate,
}: {
  readonly template: InterviewTemplateWithDetailsDto
  readonly canManage: boolean
  readonly isHighlighted: boolean
  readonly onView: () => void
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly onDuplicate: () => void
}) {
  const t = useTranslations()

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <CardContainer
      padding="md"
      shadow="sm"
      className={`group relative cursor-pointer transition-shadow hover:shadow-md ${
        isHighlighted ? "ring-2 ring-purple-400 ring-offset-2" : ""
      }`}
      onClick={onView}
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-lg font-bold text-[#a800b7]">
          {template.name.charAt(0).toUpperCase()}
        </div>
        {canManage && (
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onDuplicate()
              }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              title={t("interviewTemplates.duplicate")}
            >
              <CopyIcon size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              title={t("interviewTemplates.edit")}
            >
              <EditIcon size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
              title={t("interviewTemplates.delete")}
            >
              <TrashIcon size="sm" />
            </Button>
          </div>
        )}
      </div>

      {/* Name */}
      <div className="mb-3">
        <Heading level={3} size="md">
          {template.name}
        </Heading>
      </div>

      {/* Badges Row */}
      <div className="mb-3 flex flex-wrap gap-2">
        <FormatBadge format={template.format} />
        <DurationBadge duration={template.duration} />
        <InterviewerCountBadge count={template.interviewerCount} />
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-2 text-sm text-gray-500">
        {template.description || t("interviewTemplates.descriptionHint")}
      </p>

      {/* Usage Count */}
      {template.usageCount > 0 && (
        <div className="mb-4 rounded-lg bg-gray-50 p-3">
          <p className="text-sm text-gray-600">
            {t("interviewTemplates.usageCount", { count: template.usageCount })}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        {template.creator && (
          <div className="flex items-center gap-2">
            <Avatar
              src={template.creator.image}
              fallback={template.creator.name?.[0] || template.creator.email[0]}
              size="sm"
            />
            <div>
              <p className="text-xs text-gray-500">{t("interviewTemplates.table.createdBy")}</p>
              <p className="text-sm font-medium text-gray-900">
                {template.creator.name || template.creator.email}
              </p>
            </div>
          </div>
        )}
        <div className="text-right">
          <p className="text-xs text-gray-500">{t("interviewTemplates.table.created")}</p>
          <p className="text-sm text-gray-600">{formatDate(template.createdAt)}</p>
        </div>
      </div>
    </CardContainer>
  )
}

export function InterviewTemplatesListTemplate({
  templates,
  isLoading,
  canManageTemplates,
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  onSearch,
  onClearFilters,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  highlightedTemplateId,
  templateToDelete,
  isDeleting,
  onCreateTemplate,
  onViewTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onConfirmDelete,
  onCancelDelete,
  onDuplicateTemplate,
}: InterviewTemplatesListTemplateProps) {
  const t = useTranslations()

  // Determine if we have any templates at all (for showing filters)
  const hasAnyTemplates = totalItems > 0 || templates.length > 0
  const hasActiveFilters = !!searchQuery

  // Loading state - for subtle loading indicator (same pattern as job-postings)
  const isRefreshing = isLoading

  // Helper to render content based on state
  function renderTemplatesContent() {
    // No templates and no active filters - show empty state (only when not loading)
    if (!hasAnyTemplates && !hasActiveFilters && !isLoading) {
      return (
        <EmptyState
          icon={<LayersIcon size="lg" />}
          title={t("interviewTemplates.noTemplates")}
          description={t("interviewTemplates.noTemplatesDescription")}
          action={
            canManageTemplates
              ? { label: t("interviewTemplates.create"), onClick: onCreateTemplate }
              : undefined
          }
        />
      )
    }

    // No results from search/filter
    if (templates.length === 0 && hasActiveFilters) {
      return (
        <div className="py-12 text-center">
          <p className="mb-4 text-gray-500">{t("interviewTemplates.noResults")}</p>
          {onClearFilters && (
            <Button variant="outline" onClick={onClearFilters}>
              {t("interviewTemplates.clearFilters")}
            </Button>
          )}
        </div>
      )
    }

    if (viewMode === "list") {
      return (
        <InterviewTemplateTable
          templates={templates}
          onView={onViewTemplate}
          onEdit={onEditTemplate}
          onDelete={onDeleteTemplate}
          onDuplicate={onDuplicateTemplate}
          canManage={canManageTemplates}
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
          {canManageTemplates && (
            <Button
              variant="ghost"
              onClick={onCreateTemplate}
              className="flex h-auto min-h-[280px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-gray-500 transition-colors hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
            >
              <PlusIcon size="lg" className="mb-2" />
              <span className="text-sm font-medium">{t("interviewTemplates.createNew")}</span>
            </Button>
          )}

          {/* Template Cards */}
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              canManage={canManageTemplates}
              isHighlighted={template.id === highlightedTemplateId}
              onView={() => onViewTemplate(template.id)}
              onEdit={() => onEditTemplate(template.id)}
              onDelete={() => onDeleteTemplate(template)}
              onDuplicate={() => onDuplicateTemplate(template)}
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
        title={t("interviewTemplates.title")}
        subtitle={t("interviewTemplates.subtitle")}
        actions={
          canManageTemplates && (
            <Button onClick={onCreateTemplate}>
              <PlusIcon size="sm" className="mr-2" />
              {t("interviewTemplates.create")}
            </Button>
          )
        }
      />

      {/* Search Bar & View Toggle */}
      {(isLoading || hasAnyTemplates || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {renderTemplatesContent()}

      {/* Delete Template Modal */}
      <Modal
        isOpen={!!templateToDelete}
        onClose={onCancelDelete}
        title={t("interviewTemplates.delete")}
        size="sm"
      >
        <div className="py-4">
          <p className="text-gray-600">{t("interviewTemplates.deleteConfirm")}</p>
          {templateToDelete && templateToDelete.usageCount > 0 && (
            <p className="mt-2 text-sm text-amber-600">
              {t("interviewTemplates.deleteWarning", { count: templateToDelete.usageCount })}
            </p>
          )}
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={onCancelDelete} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={onConfirmDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? t("common.deleting") : t("interviewTemplates.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
