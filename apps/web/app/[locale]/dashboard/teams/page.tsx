"use client"

import { useEffect, useState } from "react"

import type { TeamWithDetailsDto } from "@crocova/types"

import { TeamsTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

export default function TeamsPage() {
  const { currentOrganization, canManageTeams } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const [teams, setTeams] = useState<TeamWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTeamName, setNewTeamName] = useState("")
  const [newTeamDescription, setNewTeamDescription] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTeams = async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const data = await apiClient.getTeams(currentOrganization.id)
      setTeams(data)
    } catch (err) {
      console.error("Failed to fetch teams:", err)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTeams()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganization])

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentOrganization || !newTeamName.trim()) return

    setIsCreating(true)
    setError(null)

    try {
      await apiClient.createTeam(currentOrganization.id, {
        name: newTeamName.trim(),
        description: newTeamDescription.trim() || undefined,
      })
      setNewTeamName("")
      setNewTeamDescription("")
      setShowCreateModal(false)
      await fetchTeams()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to create team")
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteTeam = async (teamId: string) => {
    if (!currentOrganization) return
    if (!confirm("Are you sure you want to delete this team?")) return

    try {
      await apiClient.deleteTeam(currentOrganization.id, teamId)
      await fetchTeams()
    } catch (err) {
      console.error("Failed to delete team:", err)
      notify.error(t("notifications.deleteFailed"))
    }
  }

  const handleCloseModal = () => {
    setShowCreateModal(false)
    setError(null)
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
    <TeamsTemplate
      teams={teams}
      isLoading={isLoading}
      canManageTeams={canManageTeams}
      showCreateModal={showCreateModal}
      newTeamName={newTeamName}
      newTeamDescription={newTeamDescription}
      isCreating={isCreating}
      error={error}
      onOpenCreateModal={() => setShowCreateModal(true)}
      onCloseCreateModal={handleCloseModal}
      onTeamNameChange={setNewTeamName}
      onTeamDescriptionChange={setNewTeamDescription}
      onCreateTeam={handleCreateTeam}
      onDeleteTeam={handleDeleteTeam}
    />
  )
}
