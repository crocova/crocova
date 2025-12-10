"use client"

import { useCallback, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  JourneysListTemplate,
  type JourneySummary,
  type ViewMode,
} from "@/components/ui-v3/templates/journeys-list-template"
import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"
import type { JourneyStatus } from "@/types/journey"

// Mock data factory - uses translations for descriptions
function createMockJourneys(t: ReturnType<typeof useTranslations>): JourneySummary[] {
  return [
    {
      id: "1",
      name: t("journeys.mockData.welcomeName"),
      description: t("journeys.mockData.welcomeDesc"),
      status: "ACTIVE",
      triggerType: "APPLICATION_RECEIVED",
      stepsCount: 3,
      createdAt: new Date("2024-01-15"),
      updatedAt: new Date("2024-01-20"),
    },
    {
      id: "2",
      name: t("journeys.mockData.followUpName"),
      description: t("journeys.mockData.followUpDesc"),
      status: "DRAFT",
      triggerType: "APPLICATION_STATUS_CHANGED",
      stepsCount: 5,
      createdAt: new Date("2024-02-01"),
      updatedAt: new Date("2024-02-01"),
    },
    {
      id: "3",
      name: t("journeys.mockData.rejectionName"),
      description: t("journeys.mockData.rejectionDesc"),
      status: "PAUSED",
      triggerType: "APPLICATION_STATUS_CHANGED",
      stepsCount: 2,
      createdAt: new Date("2024-01-10"),
      updatedAt: new Date("2024-02-15"),
    },
  ]
}

export default function JourneysPage() {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, canManageTeams: canManageJourneys } = useOrganization()

  // Create mock journeys with translations
  const mockJourneys = useMemo(() => createMockJourneys(t), [t])

  // State
  const [journeys, setJourneys] = useState<JourneySummary[]>(mockJourneys)
  const [isLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<JourneyStatus | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("cards")
  const [journeyToDelete, setJourneyToDelete] = useState<JourneySummary | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Filter journeys based on search and status
  const filteredJourneys = useMemo(() => {
    return journeys.filter((journey) => {
      // Status filter
      if (statusFilter !== "ALL" && journey.status !== statusFilter) {
        return false
      }

      // Search filter
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase()
        const nameMatch = journey.name.toLowerCase().includes(searchLower)
        const descMatch = journey.description?.toLowerCase().includes(searchLower)
        return nameMatch || descMatch
      }

      return true
    })
  }, [journeys, searchQuery, statusFilter])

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
    if (!journeyToDelete) return

    setIsDeleting(true)
    // TODO: Replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setJourneys((prev) => prev.filter((j) => j.id !== journeyToDelete.id))
    setJourneyToDelete(null)
    setIsDeleting(false)
  }, [journeyToDelete])

  const handleCancelDelete = useCallback(() => {
    setJourneyToDelete(null)
  }, [])

  return (
    <JourneysListTemplate
      journeys={filteredJourneys}
      totalJourneysCount={journeys.length}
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
