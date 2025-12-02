"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { JourneysListTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { filterMockJourneys } from "@/lib/mock-data/journeys"

export default function JourneysPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, canManageTeams: canManageJourneys } = useOrganization()

  // State
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<JourneyStatus | "ALL">("ALL")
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
  const filteredJourneys = useMemo(() => {
    return filterMockJourneys(statusFilter, searchQuery)
  }, [searchQuery, statusFilter])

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
    // and then refresh the data. For mock data, we just log and close.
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
          <h2 className="mb-2 text-xl font-semibold text-gray-900">No Organization</h2>
          <p className="text-gray-600">Create an organization to manage journeys</p>
        </div>
      </div>
    )
  }

  return (
    <JourneysListTemplate
      journeys={filteredJourneys}
      isLoading={isLoading}
      canManageJourneys={canManageJourneys}
      searchQuery={searchQuery}
      statusFilter={statusFilter}
      journeyToDelete={journeyToDelete}
      isDeleting={isDeleting}
      onSearchChange={setSearchQuery}
      onStatusFilterChange={setStatusFilter}
      onCreateJourney={handleCreateJourney}
      onEditJourney={handleEditJourney}
      onDeleteJourney={handleDeleteJourney}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
    />
  )
}
