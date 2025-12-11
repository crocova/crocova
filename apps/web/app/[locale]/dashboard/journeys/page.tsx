"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JourneyStatus as ApiJourneyStatus, JourneySummaryDto } from "@crocova/types"

import {
  JourneysListTemplate,
  type JourneySummary,
  type ViewMode,
} from "@/components/ui-v3/templates/journeys-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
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

export default function JourneysPage() {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, canManageTeams: canManageJourneys } = useOrganization()
  const notify = useNotification()

  // Refs for stable access in effects (avoids dependency issues)
  const notifyRef = useRef(notify)
  notifyRef.current = notify

  // State
  const [journeys, setJourneys] = useState<JourneySummary[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<JourneyStatus | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [journeyToDelete, setJourneyToDelete] = useState<JourneySummary | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch journeys from API - uses refs for stable effect
  useEffect(() => {
    if (!currentOrganization) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    apiClient
      .getJourneys(currentOrganization.id, {
        search: searchQuery || undefined,
        status: statusFilter !== "ALL" ? (statusFilter as ApiJourneyStatus) : undefined,
      })
      .then((response) => {
        setJourneys(response.data.map(transformToSummary))
        setTotalCount(response.meta.total)
      })
      .catch((error) => {
        console.error("Failed to fetch journeys:", error)
        notifyRef.current.error(t("journeys.toasts.loadFailed"))
      })
      .finally(() => setIsLoading(false))
  }, [currentOrganization, searchQuery, statusFilter, t])

  // Handlers
  const handleCreateJourney = useCallback(() => {
    router.push(`/${locale}/dashboard/journeys/new`)
  }, [router, locale])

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
      setTotalCount((prev) => prev - 1)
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

  return (
    <JourneysListTemplate
      journeys={journeys}
      totalJourneysCount={totalCount}
      isLoading={isLoading}
      canManageJourneys={canManageJourneys}
      hasOrganization={!!currentOrganization}
      searchQuery={searchQuery}
      statusFilter={statusFilter}
      viewMode={viewMode}
      journeyToDelete={journeyToDelete}
      isDeleting={isDeleting}
      onSearchChange={setSearchQuery}
      onStatusFilterChange={setStatusFilter}
      onViewModeChange={setViewMode}
      onCreateJourney={handleCreateJourney}
      onEditJourney={handleEditJourney}
      onDeleteJourney={handleDeleteJourney}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
    />
  )
}
