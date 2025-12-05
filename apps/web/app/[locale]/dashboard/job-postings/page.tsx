"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

import {
  JobPostingsListTemplate,
  type SortColumn,
  type SortDirection,
  type ViewMode,
} from "@/components/ui-v3/templates/job-postings-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

export default function JobPostingsPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, canManageTeams: canManageJobPostings } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // State
  const [jobPostings, setJobPostings] = useState<JobPostingSummaryDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<JobPostingStatus | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [sortColumn, setSortColumn] = useState<SortColumn | null>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [jobPostingToDelete, setJobPostingToDelete] = useState<JobPostingSummaryDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch job postings from API
  const fetchJobPostings = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getJobPostings(currentOrganization.id, {
        status: statusFilter !== "ALL" ? statusFilter : undefined,
      })
      setJobPostings(response.data)
    } catch (error) {
      console.error("Failed to fetch job postings:", error)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [currentOrganization, statusFilter])

  useEffect(() => {
    fetchJobPostings()
  }, [fetchJobPostings])

  // Filter job postings based on search (client-side for now)
  const filteredJobPostings = useMemo(() => {
    if (!searchQuery) return jobPostings

    const searchLower = searchQuery.toLowerCase()
    return jobPostings.filter((jp) => {
      const titleMatch = jp.title.toLowerCase().includes(searchLower)
      const deptMatch = jp.department?.name.toLowerCase().includes(searchLower)
      const locationMatch = jp.locations.some(
        (loc) =>
          loc.cityName?.toLowerCase().includes(searchLower) ||
          loc.countryName?.toLowerCase().includes(searchLower)
      )
      return titleMatch || deptMatch || locationMatch
    })
  }, [jobPostings, searchQuery])

  // Sort filtered job postings
  const sortedJobPostings = useMemo(() => {
    if (!sortColumn) return filteredJobPostings

    return [...filteredJobPostings].sort((a, b) => {
      let aVal: string | number | Date | null | undefined
      let bVal: string | number | Date | null | undefined

      // Handle special cases for nested or transformed values
      switch (sortColumn) {
        case "department":
          aVal = a.department?.name
          bVal = b.department?.name
          break
        case "locations":
          aVal = a.locations[0]?.cityName || a.locations[0]?.countryName
          bVal = b.locations[0]?.cityName || b.locations[0]?.countryName
          break
        default:
          aVal = a[sortColumn]
          bVal = b[sortColumn]
      }

      // Handle null/undefined
      if (aVal == null) return 1
      if (bVal == null) return -1

      // Date comparison
      if (aVal instanceof Date) aVal = aVal.getTime()
      if (bVal instanceof Date) bVal = bVal.getTime()

      // String comparison (case-insensitive)
      if (typeof aVal === "string" && typeof bVal === "string") {
        aVal = aVal.toLowerCase()
        bVal = bVal.toLowerCase()
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [filteredJobPostings, sortColumn, sortDirection])

  // Sort handler
  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  // Handlers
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
      jobPostings={sortedJobPostings}
      isLoading={isLoading}
      canManageJobPostings={canManageJobPostings}
      searchQuery={searchQuery}
      statusFilter={statusFilter}
      viewMode={viewMode}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={handleSort}
      jobPostingToDelete={jobPostingToDelete}
      isDeleting={isDeleting}
      onSearchChange={setSearchQuery}
      onStatusFilterChange={setStatusFilter}
      onViewModeChange={setViewMode}
      onCreateJobPosting={handleCreateJobPosting}
      onEditJobPosting={handleEditJobPosting}
      onDeleteJobPosting={handleDeleteJobPosting}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
    />
  )
}
