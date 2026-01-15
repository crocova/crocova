"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JobQuestionGroupWithCreatorDto, PaginationMeta } from "@crocova/types"

import { JobQuestionsListTemplate } from "@/components/ui-v3/templates/job-questions-list-template"
import type { JobQuestionGroupSortColumn } from "@/components/ui-v3/templates/job-questions-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

function JobQuestionsPageContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization, isAdmin: canManageGroups } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams } = useTableParams({
    defaultLimit: 20,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
  })

  // State
  const [groups, setGroups] = useState<JobQuestionGroupWithCreatorDto[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [groupToDelete, setGroupToDelete] = useState<JobQuestionGroupWithCreatorDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchInput, setSearchInput] = useState(params.search ?? "")

  // Sync search input when URL params change (browser navigation)
  useEffect(() => {
    setSearchInput(params.search ?? "")
  }, [params.search])

  // Fetch groups from API with server-side pagination
  const fetchGroups = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getJobQuestionGroups(currentOrganization.id, {
        page: params.page,
        limit: params.limit,
        search: params.search,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
      })
      setGroups(response.data)
      setMeta(response.meta)
    } catch (error) {
      console.error("Failed to fetch job question groups:", error)
      notify.error(t("jobQuestions.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [
    currentOrganization,
    params.page,
    params.limit,
    params.search,
    params.sortBy,
    params.sortOrder,
  ])

  // Fetch on mount and when params change
  useEffect(() => {
    fetchGroups()
  }, [fetchGroups])

  // Handler functions
  const handleSort = (column: JobQuestionGroupSortColumn) => {
    toggleSort(column)
  }

  // Search handler
  const handleSearch = useCallback(() => {
    setParams({ search: searchInput || undefined, page: 1 })
  }, [searchInput, setParams])

  const handlePageChange = (page: number) => {
    setParam("page", page)
  }

  const handleItemsPerPageChange = (limit: number) => {
    setParams({ limit, page: 1 })
  }

  const handleClearFilters = () => {
    setSearchInput("")
    resetParams()
  }

  // Navigate to create page
  const handleCreateGroup = () => {
    router.push(`/${locale}/dashboard/job-questions/new`)
  }

  // Navigate to edit page
  const handleEditGroup = (group: JobQuestionGroupWithCreatorDto) => {
    router.push(`/${locale}/dashboard/job-questions/${group.id}/edit`)
  }

  const handleDeleteGroup = (group: JobQuestionGroupWithCreatorDto) => {
    setGroupToDelete(group)
  }

  const handleConfirmDelete = async () => {
    if (!groupToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteJobQuestionGroup(currentOrganization.id, groupToDelete.id)
      notify.success(t("jobQuestions.notifications.deleted"))
      setGroupToDelete(null)
      // Refresh the list
      await fetchGroups()
    } catch (error) {
      console.error("Failed to delete job question group:", error)
      notify.error(t("jobQuestions.notifications.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setGroupToDelete(null)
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
    <JobQuestionsListTemplate
      groups={groups}
      isLoading={isLoading}
      canManageGroups={canManageGroups}
      searchQuery={searchInput}
      sortColumn={(params.sortBy as JobQuestionGroupSortColumn) ?? "createdAt"}
      sortDirection={params.sortOrder ?? "desc"}
      onSort={handleSort}
      groupToDelete={groupToDelete}
      isDeleting={isDeleting}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      onCreateGroup={handleCreateGroup}
      onEditGroup={handleEditGroup}
      onDeleteGroup={handleDeleteGroup}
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

export function JobQuestionsClient() {
  return (
    <Suspense fallback={null}>
      <JobQuestionsPageContent />
    </Suspense>
  )
}
