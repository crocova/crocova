"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JobPostingStatus, JobPostingSummaryDto, PaginationMeta } from "@crocova/types"

import {
  JobPostingsListTemplate,
  type SortColumn,
  type ViewMode,
} from "@/components/ui-v3/templates/job-postings-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

function JobPostingsPageContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization, canManageTeams: canManageJobPostings } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams } = useTableParams({
    defaultLimit: 20,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
    defaults: { status: undefined },
  })

  // State
  const [jobPostings, setJobPostings] = useState<JobPostingSummaryDto[]>([])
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
  const [jobPostingToDelete, setJobPostingToDelete] = useState<JobPostingSummaryDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch job postings from API with server-side pagination
  const fetchJobPostings = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getJobPostings(currentOrganization.id, {
        page: params.page,
        limit: params.limit,
        search: params.search,
        status: params.status as JobPostingStatus | undefined,
        sortBy: params.sortBy as "title" | "status" | "createdAt" | "updatedAt" | undefined,
        sortOrder: params.sortOrder,
      })
      setJobPostings(response.data)
      setMeta(response.meta)
    } catch (error) {
      console.error("Failed to fetch job postings:", error)
      notify.error(t("notifications.fetchFailed"))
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
    params.sortBy,
    params.sortOrder,
  ])

  useEffect(() => {
    fetchJobPostings()
  }, [fetchJobPostings])

  // Handler functions
  const handleSort = (column: SortColumn) => {
    toggleSort(column)
  }

  const handleSearchChange = (query: string) => {
    setParams({ search: query || undefined, page: 1 })
  }

  const handleStatusFilterChange = (status: JobPostingStatus | "ALL") => {
    setParams({ status: status === "ALL" ? undefined : status, page: 1 })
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

  const handleCreateJobPosting = () => {
    router.push(`/${locale}/dashboard/job-postings/new`)
  }

  const handleEditJobPosting = (jobPostingId: string) => {
    router.push(`/${locale}/dashboard/job-postings/${jobPostingId}`)
  }

  const handleDeleteJobPosting = (jobPosting: JobPostingSummaryDto) => {
    setJobPostingToDelete(jobPosting)
  }

  const handleConfirmDelete = async () => {
    if (!jobPostingToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteJobPosting(currentOrganization.id, jobPostingToDelete.id)
      await fetchJobPostings()
    } catch (error) {
      console.error("Failed to delete job posting:", error)
      notify.error(t("notifications.deleteFailed"))
    } finally {
      setJobPostingToDelete(null)
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setJobPostingToDelete(null)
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
    <JobPostingsListTemplate
      jobPostings={jobPostings}
      isLoading={isLoading}
      canManageJobPostings={canManageJobPostings}
      searchQuery={params.search ?? ""}
      statusFilter={(params.status as JobPostingStatus) ?? "ALL"}
      viewMode={viewMode}
      sortColumn={(params.sortBy as SortColumn) ?? "createdAt"}
      sortDirection={params.sortOrder ?? "desc"}
      onSort={handleSort}
      jobPostingToDelete={jobPostingToDelete}
      isDeleting={isDeleting}
      onSearchChange={handleSearchChange}
      onStatusFilterChange={handleStatusFilterChange}
      onViewModeChange={setViewMode}
      onCreateJobPosting={handleCreateJobPosting}
      onEditJobPosting={handleEditJobPosting}
      onDeleteJobPosting={handleDeleteJobPosting}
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

export default function JobPostingsPage() {
  return (
    <Suspense fallback={null}>
      <JobPostingsPageContent />
    </Suspense>
  )
}
