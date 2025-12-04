"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { JourneysListTemplate } from "@/components/ui-v3/templates"
import type { SortColumn, SortDirection, ViewMode } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"

export default function JourneysPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, canManageTeams: canManageJourneys } = useOrganization()
  const t = useTranslations()

  // State
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<JourneyStatus | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [sortColumn, setSortColumn] = useState<SortColumn | null>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [journeyToDelete, setJourneyToDelete] = useState<JourneyWithDetailsDto | null>(null)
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

  // Filter journeys based on search and status
  // Empty journeys for now (placeholder) - will be replaced with API data
  const filteredJourneys = useMemo(() => {
    const journeys: JourneyWithDetailsDto[] = []
    return journeys.filter((journey) => {
      const matchesSearch = journey.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === "ALL" || journey.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [searchQuery, statusFilter])

  // Sort filtered journeys
  const sortedJourneys = useMemo(() => {
    if (!sortColumn) return filteredJourneys

    return [...filteredJourneys].sort((a, b) => {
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
  }, [filteredJourneys, sortColumn, sortDirection])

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
  const handleCreateJourney = () => {
    router.push(`/${locale}/dashboard/journeys/new`)
  }

  const handleEditJourney = (journeyId: string) => {
    router.push(`/${locale}/dashboard/journeys/${journeyId}`)
  }

  const handleDeleteJourney = (journey: JourneyWithDetailsDto) => {
    setJourneyToDelete(journey)
  }

  const handleConfirmDelete = async () => {
    if (!journeyToDelete) return

    setIsDeleting(true)
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // In a real implementation, this would call the API to delete the journey
    // and then refresh the data. For now, we just log and close.
    console.log("Deleting journey:", journeyToDelete.id)
    setJourneyToDelete(null)
    setIsDeleting(false)
  }

  const handleCancelDelete = () => {
    setJourneyToDelete(null)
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
    <JourneysListTemplate
      journeys={sortedJourneys}
      isLoading={isLoading}
      canManageJourneys={canManageJourneys}
      searchQuery={searchQuery}
      statusFilter={statusFilter}
      viewMode={viewMode}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={handleSort}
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
