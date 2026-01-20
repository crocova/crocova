"use client"

import { Suspense, useCallback, useEffect, useState } from "react"

import { InterviewDetailModal } from "@/components/ui-v3/organisms/interview-detail-modal"
import { RescheduleInterviewModal } from "@/components/ui-v3/organisms/reschedule-interview-modal"
import {
  InterviewsListTemplate,
  type SortColumn,
} from "@/components/ui-v3/templates/interviews-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewStatus,
  ScheduledInterviewWithParticipantsDto,
} from "@/types/interview-template"

type StatusFilter = "all" | InterviewStatus

function InterviewsPageContent() {
  const { currentOrganization, canManageTeams: canManageInterviews } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams } = useTableParams({
    defaultLimit: 20,
    defaultSortBy: "scheduledAt",
    defaultSortOrder: "desc",
  })

  // State
  const [interviews, setInterviews] = useState<ScheduledInterviewWithParticipantsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    (params.status as StatusFilter) || "all"
  )
  const [searchInput, setSearchInput] = useState(params.search ?? "")

  // Modal states
  const [selectedInterview, setSelectedInterview] =
    useState<ScheduledInterviewWithParticipantsDto | null>(null)
  const [interviewToCancel, setInterviewToCancel] =
    useState<ScheduledInterviewWithParticipantsDto | null>(null)
  const [interviewToReschedule, setInterviewToReschedule] =
    useState<ScheduledInterviewWithParticipantsDto | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)

  // Sync search input when URL params change (browser navigation)
  useEffect(() => {
    setSearchInput(params.search ?? "")
  }, [params.search])

  // Fetch interviews from API
  const fetchInterviews = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getInterviews(currentOrganization.id, {
        status: statusFilter !== "all" ? statusFilter : undefined,
      })
      setInterviews(response)
    } catch (error) {
      console.error("Failed to fetch interviews:", error)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [currentOrganization, statusFilter])

  useEffect(() => {
    fetchInterviews()
  }, [fetchInterviews])

  // Filter interviews client-side for search
  const filteredInterviews = interviews.filter((interview) => {
    if (!searchInput) return true
    const search = searchInput.toLowerCase()
    return (
      interview.candidateName.toLowerCase().includes(search) ||
      interview.candidateEmail.toLowerCase().includes(search) ||
      interview.title.toLowerCase().includes(search)
    )
  })

  // Handler functions
  const handleSort = (column: SortColumn) => {
    toggleSort(column)
  }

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
    setStatusFilter("all")
    resetParams()
  }

  const handleStatusFilterChange = (status: StatusFilter) => {
    setStatusFilter(status)
    setParam("status", status === "all" ? undefined : status)
  }

  const handleViewDetails = (interview: ScheduledInterviewWithParticipantsDto) => {
    setSelectedInterview(interview)
  }

  const handleCloseDetails = () => {
    setSelectedInterview(null)
  }

  const handleReschedule = (interview: ScheduledInterviewWithParticipantsDto) => {
    setInterviewToReschedule(interview)
  }

  const handleCloseReschedule = () => {
    setInterviewToReschedule(null)
  }

  const handleRescheduleSuccess = () => {
    fetchInterviews()
  }

  const handleCancel = (interview: ScheduledInterviewWithParticipantsDto) => {
    setInterviewToCancel(interview)
  }

  const handleConfirmCancel = async () => {
    if (!interviewToCancel || !currentOrganization) return

    setIsCancelling(true)
    try {
      await apiClient.cancelInterview(currentOrganization.id, interviewToCancel.id)
      notify.success(t("interviews.cancelSuccess"))
      await fetchInterviews()
    } catch (error) {
      console.error("Failed to cancel interview:", error)
      notify.error(t("interviews.cancelError"))
    } finally {
      setInterviewToCancel(null)
      setIsCancelling(false)
    }
  }

  const handleCancelCancelModal = () => {
    setInterviewToCancel(null)
  }

  const handleComplete = async (interview: ScheduledInterviewWithParticipantsDto) => {
    if (!currentOrganization) return

    try {
      await apiClient.completeInterview(currentOrganization.id, interview.id)
      notify.success(t("interviews.completeSuccess"))
      await fetchInterviews()
    } catch (error) {
      console.error("Failed to complete interview:", error)
      notify.error(t("interviews.completeError"))
    }
  }

  const handleMarkNoShow = async (interview: ScheduledInterviewWithParticipantsDto) => {
    if (!currentOrganization) return

    try {
      await apiClient.markNoShow(currentOrganization.id, interview.id)
      notify.success(t("interviews.noShowSuccess"))
      await fetchInterviews()
    } catch (error) {
      console.error("Failed to mark no-show:", error)
      notify.error(t("interviews.noShowError"))
    }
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
    <>
      <InterviewsListTemplate
        interviews={filteredInterviews}
        isLoading={isLoading}
        canManageInterviews={canManageInterviews}
        searchQuery={searchInput}
        statusFilter={statusFilter}
        sortColumn={(params.sortBy as SortColumn) ?? "scheduledAt"}
        sortDirection={params.sortOrder ?? "desc"}
        onSort={handleSort}
        totalItems={filteredInterviews.length}
        currentPage={params.page ?? 1}
        itemsPerPage={params.limit ?? 20}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
        interviewToCancel={interviewToCancel}
        isCancelling={isCancelling}
        onSearchChange={setSearchInput}
        onSearch={handleSearch}
        onStatusFilterChange={handleStatusFilterChange}
        onViewDetails={handleViewDetails}
        onReschedule={handleReschedule}
        onCancel={handleCancel}
        onConfirmCancel={handleConfirmCancel}
        onCancelCancelModal={handleCancelCancelModal}
        onComplete={handleComplete}
        onMarkNoShow={handleMarkNoShow}
        onClearFilters={handleClearFilters}
      />

      {/* Interview Detail Modal */}
      <InterviewDetailModal
        interview={selectedInterview}
        isOpen={!!selectedInterview}
        onClose={handleCloseDetails}
        onReschedule={handleReschedule}
        onCancel={handleCancel}
        onComplete={handleComplete}
        onMarkNoShow={handleMarkNoShow}
        canManage={canManageInterviews}
      />

      {/* Reschedule Interview Modal */}
      <RescheduleInterviewModal
        interview={interviewToReschedule}
        isOpen={!!interviewToReschedule}
        onClose={handleCloseReschedule}
        onSuccess={handleRescheduleSuccess}
      />
    </>
  )
}

export function InterviewsClient() {
  return (
    <Suspense fallback={null}>
      <InterviewsPageContent />
    </Suspense>
  )
}
