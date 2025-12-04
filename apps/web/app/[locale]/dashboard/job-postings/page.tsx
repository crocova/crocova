"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { JobPostingsListTemplate } from "@/components/ui-v3/templates"
import type { SortColumn, SortDirection, ViewMode } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"
import { filterMockJobPostings } from "@/lib/mock-data/job-postings"

export default function JobPostingsPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, canManageTeams: canManageJobPostings } = useOrganization()
  const t = useTranslations()

  // State
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<JourneyStatus | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [sortColumn, setSortColumn] = useState<SortColumn | null>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [jobPostingToDelete, setJobPostingToDelete] = useState<JourneyWithDetailsDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Simulate initial data loading
  useEffect(() => {
    if (!currentOrganization) return

    setIsLoading(true)
    // Simulate API call delay
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [currentOrganization])

  // Filter job postings based on search and status
  const filteredJobPostings = useMemo(() => {
    return filterMockJobPostings(statusFilter, searchQuery)
  }, [searchQuery, statusFilter])

  // Sort filtered job postings
  const sortedJobPostings = useMemo(() => {
    if (!sortColumn) return filteredJobPostings

    return [...filteredJobPostings].sort((a, b) => {
      let aVal: string | number | null | undefined = a[sortColumn]
      let bVal: string | number | null | undefined = b[sortColumn]

      // Handle null/undefined
      if (aVal == null) return 1
      if (bVal == null) return -1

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

  const handleDeleteJobPosting = (jobPosting: JourneyWithDetailsDto) => {
    setJobPostingToDelete(jobPosting)
  }

  const handleConfirmDelete = async () => {
    if (!jobPostingToDelete) return

    setIsDeleting(true)
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // In a real implementation, this would call the API to delete the job posting
    // and then refresh the data. For mock data, we just log and close.
    console.log("Deleting job posting:", jobPostingToDelete.id)
    setJobPostingToDelete(null)
    setIsDeleting(false)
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
