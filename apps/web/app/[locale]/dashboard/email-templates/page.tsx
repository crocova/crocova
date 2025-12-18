"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { PaginationMeta } from "@crocova/types"

import type { ViewMode } from "@/components/ui-v3/templates"
import { EmailTemplatesListTemplate } from "@/components/ui-v3/templates/email-templates-list-template"
import type { EmailTemplateSortColumn } from "@/components/ui-v3/templates/email-templates-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

function EmailTemplatesPageContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization, isAdmin: canManageEmailTemplates } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams } = useTableParams({
    defaultLimit: 20,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
    defaults: { status: undefined, category: undefined },
  })

  // State
  const [templates, setTemplates] = useState<EmailTemplateWithDetailsDto[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [templateToDelete, setTemplateToDelete] = useState<EmailTemplateWithDetailsDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch templates from API with server-side pagination
  const fetchTemplates = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getEmailTemplates(currentOrganization.id, {
        page: params.page,
        limit: params.limit,
        search: params.search,
        status: params.status as string | undefined,
        category: params.category as string | undefined,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
      })
      setTemplates(response.data)
      setMeta(response.meta)
    } catch (error) {
      console.error("Failed to fetch email templates:", error)
      notify.error(t("emailTemplates.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [
    currentOrganization,
    params.page,
    params.limit,
    params.search,
    params.status,
    params.category,
    params.sortBy,
    params.sortOrder,
  ])

  // Fetch on mount and when params change
  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  // Handler functions
  const handleSort = (column: EmailTemplateSortColumn) => {
    toggleSort(column)
  }

  const handleSearchChange = (query: string) => {
    setParams({ search: query || undefined, page: 1 })
  }

  const handleStatusFilterChange = (status: TemplateStatus | "ALL") => {
    setParams({ status: status === "ALL" ? undefined : status, page: 1 })
  }

  const handleCategoryFilterChange = (category: TemplateCategory | "ALL") => {
    setParams({ category: category === "ALL" ? undefined : category, page: 1 })
  }

  const handlePageChange = (page: number) => {
    setParam("page", page)
  }

  const handleItemsPerPageChange = (limit: number) => {
    setParams({ limit, page: 1 })
  }

  const handleClearFilters = () => {
    resetParams()
  }

  const handleCreateTemplate = () => {
    router.push(`/${locale}/dashboard/email-templates/new`)
  }

  const handleEditTemplate = (templateId: string) => {
    router.push(`/${locale}/dashboard/email-templates/${templateId}`)
  }

  const handleDeleteTemplate = (template: EmailTemplateWithDetailsDto) => {
    setTemplateToDelete(template)
  }

  const handleConfirmDelete = async () => {
    if (!templateToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteEmailTemplate(currentOrganization.id, templateToDelete.id)
      notify.success(t("emailTemplates.notifications.deleted"))
      setTemplateToDelete(null)
      // Refresh the list
      await fetchTemplates()
    } catch (error) {
      console.error("Failed to delete template:", error)
      notify.error(t("emailTemplates.notifications.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setTemplateToDelete(null)
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            {t("dashboard.noOrganization")}
          </h2>
          <p className="text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  return (
    <EmailTemplatesListTemplate
      templates={templates}
      isLoading={isLoading}
      canManageEmailTemplates={canManageEmailTemplates}
      searchQuery={params.search ?? ""}
      statusFilter={(params.status as TemplateStatus) ?? "ALL"}
      categoryFilter={(params.category as TemplateCategory) ?? "ALL"}
      viewMode={viewMode}
      sortColumn={(params.sortBy as EmailTemplateSortColumn) ?? "createdAt"}
      sortDirection={params.sortOrder ?? "desc"}
      onSort={handleSort}
      templateToDelete={templateToDelete}
      isDeleting={isDeleting}
      onSearchChange={handleSearchChange}
      onStatusFilterChange={handleStatusFilterChange}
      onCategoryFilterChange={handleCategoryFilterChange}
      onViewModeChange={setViewMode}
      onCreateTemplate={handleCreateTemplate}
      onEditTemplate={handleEditTemplate}
      onDeleteTemplate={handleDeleteTemplate}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
      onClearFilters={handleClearFilters}
      // Pagination props
      totalItems={meta.total}
      currentPage={meta.page}
      itemsPerPage={meta.limit}
      onPageChange={handlePageChange}
      onItemsPerPageChange={handleItemsPerPageChange}
    />
  )
}

export default function EmailTemplatesPage() {
  return (
    <Suspense fallback={null}>
      <EmailTemplatesPageContent />
    </Suspense>
  )
}
