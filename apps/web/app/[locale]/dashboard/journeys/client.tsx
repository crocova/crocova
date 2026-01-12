"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import type {
  JourneyStatus as ApiJourneyStatus,
  JourneySummaryDto,
  PaginationMeta,
} from "@crocova/types"

import {
  JourneysListTemplate,
  type JourneySummary,
  type SortColumn,
  type ViewMode,
} from "@/components/ui-v3/templates/journeys-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { JourneyStatus } from "@/types/journey"

// Transform API DTO to frontend summary format
function transformToSummary(dto: JourneySummaryDto): JourneySummary {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description ?? undefined,
    status: dto.status as JourneyStatus,
    triggerType: dto.triggerType as JourneySummary["triggerType"],
    stepsCount: dto.stepCount,
    notificationCount: dto.notificationCount,
    executionCount: dto.activeExecutionCount,
    jobPostings: dto.jobPostings.map((jp) => ({ id: jp.id, title: jp.title })),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  }
}

function JourneysPageContent() {
  const t = useTranslations()
  const router = useRouter()
  const routeParams = useParams()
  const searchParams = useSearchParams()
  const locale = routeParams.locale as string
  const { currentOrganization, canManageTeams: canManageJourneys } = useOrganization()
  const notify = useNotification()

  // Highlight newly created/edited journey
  const highlightParam = searchParams.get("highlight")
  const [highlightedJourneyId, setHighlightedJourneyId] = useState<string | null>(highlightParam)

  // Clear highlight after animation completes (4 seconds)
  useEffect(() => {
    if (highlightParam) {
      setHighlightedJourneyId(highlightParam)
      const timer = setTimeout(() => {
        setHighlightedJourneyId(null)
        // Remove highlight param from URL without navigation
        const url = new URL(window.location.href)
        url.searchParams.delete("highlight")
        router.replace(url.pathname + url.search, { scroll: false })
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [highlightParam, router])

  // Refs for stable access in effects (avoids dependency issues)
  const notifyRef = useRef(notify)
  notifyRef.current = notify

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams } = useTableParams({
    defaultLimit: 20,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
  })

  // State
  const [journeys, setJourneys] = useState<JourneySummary[]>([])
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
  const [hasJobDescriptions, setHasJobDescriptions] = useState<boolean>(false)
  const [hasEmailTemplates, setHasEmailTemplates] = useState<boolean>(false)
  const [journeyToDelete, setJourneyToDelete] = useState<JourneySummary | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)
  const [searchInput, setSearchInput] = useState(params.search ?? "")

  // Sync search input when URL params change (browser navigation)
  useEffect(() => {
    setSearchInput(params.search ?? "")
  }, [params.search])

  // Fetch journeys and prerequisites from API with server-side pagination
  useEffect(() => {
    if (!currentOrganization) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    const fetchData = async () => {
      try {
        const [journeysResponse, jobPostingsResponse, emailTemplatesResponse] = await Promise.all([
          apiClient.getJourneys(currentOrganization.id, {
            page: params.page,
            limit: params.limit,
            search: params.search,
            status: params.status !== undefined ? (params.status as ApiJourneyStatus) : undefined,
            sortBy: params.sortBy,
            sortOrder: params.sortOrder,
          }),
          apiClient.getJobPostings(currentOrganization.id, { limit: 1 }),
          apiClient.getEmailTemplates(currentOrganization.id, { limit: 1 }),
        ])

        setJourneys(journeysResponse.data.map(transformToSummary))
        setMeta(journeysResponse.meta)
        setHasJobDescriptions(jobPostingsResponse.meta.total > 0)
        setHasEmailTemplates(emailTemplatesResponse.meta.total > 0)
      } catch (error) {
        console.error("Failed to fetch journeys:", error)
        notifyRef.current.error(t("journeys.toasts.loadFailed"))
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [
    currentOrganization,
    params.page,
    params.limit,
    params.search,
    params.status,
    params.sortBy,
    params.sortOrder,
    t,
  ])

  // Handler functions
  const handleSort = (column: SortColumn) => {
    toggleSort(column)
  }

  // Search handlers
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

  const handleCreateJourney = useCallback(() => {
    router.push(`/${locale}/dashboard/journeys/new`)
  }, [router, locale])

  const handleViewJourney = useCallback(
    (journeyId: string) => {
      router.push(`/${locale}/dashboard/journeys/${journeyId}/applications`)
    },
    [router, locale]
  )

  const handleEditJourney = useCallback(
    (journeyId: string) => {
      router.push(`/${locale}/dashboard/journeys/${journeyId}/edit`)
    },
    [router, locale]
  )

  const handleDeleteJourney = useCallback((journey: JourneySummary) => {
    setJourneyToDelete(journey)
  }, [])

  const handleConfirmDelete = useCallback(async () => {
    if (!journeyToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteJourney(currentOrganization.id, journeyToDelete.id)
      setJourneys((prev) => prev.filter((j) => j.id !== journeyToDelete.id))
      setMeta((prev) => ({ ...prev, total: prev.total - 1 }))
      notify.success(t("journeys.toasts.deleted"))
    } catch (error) {
      console.error("Failed to delete journey:", error)
      notify.error(t("journeys.toasts.deleteFailed"))
    } finally {
      setJourneyToDelete(null)
      setIsDeleting(false)
    }
  }, [journeyToDelete, currentOrganization, notify, t])

  const handleCancelDelete = useCallback(() => {
    setJourneyToDelete(null)
  }, [])

  const handleArchiveJourney = useCallback(async () => {
    if (!journeyToDelete || !currentOrganization) return

    setIsArchiving(true)
    try {
      await apiClient.archiveJourney(currentOrganization.id, journeyToDelete.id)
      setJourneys((prev) =>
        prev.map((j) =>
          j.id === journeyToDelete.id ? { ...j, status: "ARCHIVED" as JourneyStatus } : j
        )
      )
      notify.success(t("journeys.toasts.archived"))
    } catch (error) {
      console.error("Failed to archive journey:", error)
      notify.error(t("journeys.toasts.archiveFailed"))
    } finally {
      setJourneyToDelete(null)
      setIsArchiving(false)
    }
  }, [journeyToDelete, currentOrganization, notify, t])

  const handleRestoreJourney = useCallback(
    async (journey: JourneySummary) => {
      if (!currentOrganization) return

      try {
        await apiClient.restoreJourney(currentOrganization.id, journey.id)
        setJourneys((prev) =>
          prev.map((j) => (j.id === journey.id ? { ...j, status: "DRAFT" as JourneyStatus } : j))
        )
        notify.success(t("journeys.toasts.restored"))
      } catch (error) {
        console.error("Failed to restore journey:", error)
        notify.error(t("journeys.toasts.restoreFailed"))
      }
    },
    [currentOrganization, notify, t]
  )

  return (
    <JourneysListTemplate
      journeys={journeys}
      totalJourneysCount={meta.unfilteredTotal ?? meta.total}
      isLoading={isLoading}
      canManageJourneys={canManageJourneys}
      hasOrganization={!!currentOrganization}
      hasJobDescriptions={hasJobDescriptions}
      hasEmailTemplates={hasEmailTemplates}
      searchQuery={searchInput}
      viewMode={viewMode}
      sortColumn={(params.sortBy as SortColumn) ?? "createdAt"}
      sortDirection={params.sortOrder ?? "desc"}
      onSort={handleSort}
      journeyToDelete={journeyToDelete}
      isDeleting={isDeleting}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      onViewModeChange={setViewMode}
      onCreateJourney={handleCreateJourney}
      onViewJourney={handleViewJourney}
      onEditJourney={handleEditJourney}
      onDeleteJourney={handleDeleteJourney}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
      onArchiveJourney={handleArchiveJourney}
      onRestoreJourney={handleRestoreJourney}
      isArchiving={isArchiving}
      onClearFilters={handleClearFilters}
      // Pagination props
      totalItems={meta.total}
      currentPage={meta.page}
      itemsPerPage={meta.limit}
      onPageChange={handlePageChange}
      onItemsPerPageChange={handleItemsPerPageChange}
      // Highlight
      highlightedJourneyId={highlightedJourneyId}
    />
  )
}

export function JourneysClient() {
  return (
    <Suspense fallback={null}>
      <JourneysPageContent />
    </Suspense>
  )
}
