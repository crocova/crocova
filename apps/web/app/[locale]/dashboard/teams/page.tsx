"use client"

import { useEffect, useState } from "react"

import type { TeamWithDetailsDto } from "@crocova/types"

import { Avatar } from "@/components/ui-v3/atoms/avatar"
import { Button } from "@/components/ui-v3/atoms/button"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"

export default function TeamsPage() {
  const { currentOrganization, canManageTeams } = useOrganization()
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
    }
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="h-8 w-32 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-4 w-48 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      </div>
    )
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">No Organization</h2>
          <p className="text-gray-600">Create an organization to manage teams</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-primary text-3xl font-bold text-gray-900">Teams</h1>
          <p className="mt-1 text-gray-600">Manage your organization&apos;s teams</p>
        </div>
        {canManageTeams && (
          <Button onClick={() => setShowCreateModal(true)}>
            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Team
          </Button>
        )}
      </div>

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
              <svg
                className="h-8 w-8 text-[#a800b7]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">No teams yet</h2>
            <p className="mb-4 text-gray-600">Create your first team to get started</p>
            {canManageTeams && (
              <Button onClick={() => setShowCreateModal(true)}>Create Team</Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <CardContainer
              key={team.id}
              padding="md"
              shadow="sm"
              className="transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-lg font-bold text-[#a800b7]">
                  {team.name.charAt(0)}
                </div>
                {canManageTeams && (
                  <div className="relative">
                    <button
                      onClick={() => handleDeleteTeam(team.id)}
                      className="rounded-lg p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete team"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-900">{team.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                {team.description || "No description"}
              </p>

              <div className="mt-4 flex items-center justify-between">
                {team.createdBy && (
                  <div className="flex items-center gap-2">
                    <Avatar
                      src={team.createdBy.image}
                      fallback={team.createdBy.name?.[0] || team.createdBy.email[0]}
                      size="sm"
                    />
                    <div>
                      <p className="text-xs text-gray-500">Created by</p>
                      <p className="text-sm font-medium text-gray-900">
                        {team.createdBy.name || team.createdBy.email}
                      </p>
                    </div>
                  </div>
                )}
                <div className="text-right">
                  <p className="text-xs text-gray-500">Members</p>
                  <p className="text-sm font-semibold text-gray-900">{team.memberCount || 0}</p>
                </div>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">Created {formatDate(team.createdAt)}</p>
              </div>
            </CardContainer>
          ))}

          {/* Add Team Card */}
          {canManageTeams && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-6 text-gray-500 transition-colors hover:border-[#a800b7] hover:text-[#a800b7]"
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span className="mt-2 text-sm font-medium">Create New Team</span>
            </button>
          )}
        </div>
      )}

      {/* Create Team Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <CardContainer padding="lg" shadow="xl" className="w-full max-w-md">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Create Team</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  setError(null)
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateTeam}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Team Name</label>
                  <input
                    type="text"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="e.g. Engineering"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={newTeamDescription}
                    onChange={(e) => setNewTeamDescription(e.target.value)}
                    placeholder="What does this team do?"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false)
                    setError(null)
                  }}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating || !newTeamName.trim()}>
                  {isCreating ? "Creating..." : "Create Team"}
                </Button>
              </div>
            </form>
          </CardContainer>
        </div>
      )}
    </div>
  )
}
