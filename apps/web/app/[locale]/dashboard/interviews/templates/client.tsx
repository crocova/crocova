"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import type { PaginationMeta } from "@crocova/types"

import { Heading } from "@/components/ui-v3/atoms/heading"
import {
  InterviewTemplatesListTemplate,
  type SortColumn,
  type SortDirection,
  type ViewMode,
} from "@/components/ui-v3/templates/interview-templates-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { InterviewTemplateWithDetailsDto } from "@/types/interview-template"

function InterviewTemplatesPageContent() {
  const router = useRouter()
  const routeParams = useParams()
  const searchParams = useSearchParams()
  const locale = routeParams.locale as string
  const { currentOrganization, isAdmin: canManageTemplates } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Get highlighted template ID from URL (after create/edit)
  const highlightedTemplateId = searchParams.get("highlight")

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams } = useTableParams({
    defaultLimit: 20,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
  })

  // State
  const [templates, setTemplates] = useState<InterviewTemplateWithDetailsDto[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [templateToDelete, setTemplateToDelete] = useState<InterviewTemplateWithDetailsDto | null>(
    null
  )
  const [isDeleting, setIsDeleting] = useState(false)

  // View mode state (default: list)
  const [viewMode, setViewMode] = useState<ViewMode>("list")

  // Search input state (controlled, separate from URL params)
  const [searchInput, setSearchInput] = useState(params.search ?? "")

  // Sync search input when URL params change (browser navigation)
  useEffect(() => {
    setSearchInput(params.search ?? "")
  }, [params.search])

  // Fetch templates from API with server-side pagination
  // Note: Backend may return array (old format) or { data, meta } (new format)
  const fetchTemplates = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getInterviewTemplates(currentOrganization.id, {
        page: params.page,
        limit: params.limit,
        search: params.search,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
      })

      // Handle both old format (array) and new format ({ data, meta })
      if (Array.isArray(response)) {
        // Old format: backend returns array directly
        // Apply client-side filtering for search
        let filteredData = response
        if (params.search) {
          const searchLower = params.search.toLowerCase()
          filteredData = response.filter(
            (t) =>
              t.name.toLowerCase().includes(searchLower) ||
              t.description?.toLowerCase().includes(searchLower)
          )
        }

        // Apply client-side sorting
        if (params.sortBy) {
          filteredData = [...filteredData].sort((a, b) => {
            let comparison = 0
            switch (params.sortBy) {
              case "name":
                comparison = a.name.localeCompare(b.name)
                break
              case "format":
                comparison = a.format.localeCompare(b.format)
                break
              case "duration":
                comparison = a.duration - b.duration
                break
              case "usageCount":
                comparison = a.usageCount - b.usageCount
                break
              case "createdAt":
                comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                break
            }
            return params.sortOrder === "asc" ? comparison : -comparison
          })
        }

        setTemplates(filteredData)
        setMeta({
          page: 1,
          limit: filteredData.length,
          total: filteredData.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        })
      } else {
        // New format: backend returns { data, meta }
        setTemplates(response.data)
        setMeta(response.meta)
      }
    } catch (error) {
      console.error("Failed to fetch interview templates:", error)
      notify.error(t("interviewTemplates.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [
    currentOrganization,
    params.page,
    params.limit,
    params.search,
    params.sortBy,
    params.sortOrder,
    notify,
    t,
  ])

  // Fetch on mount and when params change
  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  // Clear highlight from URL after a delay
  useEffect(() => {
    if (highlightedTemplateId) {
      const timer = setTimeout(() => {
        const url = new URL(window.location.href)
        url.searchParams.delete("highlight")
        router.replace(url.pathname + url.search, { scroll: false })
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [highlightedTemplateId, router])

  // Search handlers
  const handleSearch = useCallback(() => {
    setParams({ search: searchInput || undefined, page: 1 })
  }, [searchInput, setParams])

  const handleClearFilters = useCallback(() => {
    setSearchInput("")
    resetParams()
  }, [resetParams])

  // Pagination handlers
  const handlePageChange = useCallback(
    (page: number) => {
      setParam("page", page)
    },
    [setParam]
  )

  const handleItemsPerPageChange = useCallback(
    (limit: number) => {
      setParams({ limit, page: 1 })
    },
    [setParams]
  )

  // Sort handler
  const handleSort = useCallback(
    (column: SortColumn) => {
      toggleSort(column)
    },
    [toggleSort]
  )

  // Handler functions
  const handleCreateTemplate = () => {
    router.push(`/${locale}/dashboard/interviews/templates/new`)
  }

  const handleViewTemplate = (templateId: string) => {
    router.push(`/${locale}/dashboard/interviews/templates/${templateId}`)
  }

  const handleEditTemplate = (templateId: string) => {
    router.push(`/${locale}/dashboard/interviews/templates/${templateId}/edit`)
  }

  const handleDeleteTemplate = (template: InterviewTemplateWithDetailsDto) => {
    setTemplateToDelete(template)
  }

  const handleConfirmDelete = async () => {
    if (!templateToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteInterviewTemplate(currentOrganization.id, templateToDelete.id)
      // Refetch to update pagination correctly
      await fetchTemplates()
      notify.success(t("interviewTemplates.notifications.deleted"))
      setTemplateToDelete(null)
    } catch (error) {
      console.error("Failed to delete template:", error)
      notify.error(t("interviewTemplates.notifications.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setTemplateToDelete(null)
  }

  const handleDuplicateTemplate = async (template: InterviewTemplateWithDetailsDto) => {
    if (!currentOrganization) return

    try {
      await apiClient.duplicateInterviewTemplate(currentOrganization.id, template.id)
      // Refetch to show the duplicated template with correct pagination
      await fetchTemplates()
      notify.success(t("interviewTemplates.notifications.duplicated"))
    } catch (error) {
      console.error("Failed to duplicate template:", error)
      notify.error(t("interviewTemplates.notifications.duplicateFailed"))
    }
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <Heading level={2} className="mb-2 text-xl font-semibold text-gray-900">
            {t("dashboard.noOrganization")}
          </Heading>
          <p className="text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  return (
    <InterviewTemplatesListTemplate
      templates={templates}
      isLoading={isLoading}
      canManageTemplates={canManageTemplates}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      searchQuery={searchInput}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      onClearFilters={handleClearFilters}
      sortColumn={(params.sortBy as SortColumn) ?? "createdAt"}
      sortDirection={(params.sortOrder as SortDirection) ?? "desc"}
      onSort={handleSort}
      totalItems={meta.total}
      currentPage={meta.page}
      itemsPerPage={meta.limit}
      onPageChange={handlePageChange}
      onItemsPerPageChange={handleItemsPerPageChange}
      highlightedTemplateId={highlightedTemplateId}
      templateToDelete={templateToDelete}
      isDeleting={isDeleting}
      onCreateTemplate={handleCreateTemplate}
      onViewTemplate={handleViewTemplate}
      onEditTemplate={handleEditTemplate}
      onDeleteTemplate={handleDeleteTemplate}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
      onDuplicateTemplate={handleDuplicateTemplate}
    />
  )
}

export function InterviewTemplatesClient() {
  return (
    <Suspense fallback={null}>
      <InterviewTemplatesPageContent />
    </Suspense>
  )
}
