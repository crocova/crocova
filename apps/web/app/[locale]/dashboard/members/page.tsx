"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { OrganizationRole, type OrganizationMemberWithUserDto } from "@crocova/types"

import { Avatar } from "@/components/ui-v3/atoms/avatar"
import { Button } from "@/components/ui-v3/atoms/button"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"

const roleColors = {
  OWNER: "bg-purple-100 text-[#a800b7]",
  ADMIN: "bg-blue-100 text-blue-700",
  MEMBER: "bg-gray-100 text-gray-700",
  VIEWER: "bg-amber-100 text-amber-700",
}

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700",
  SUSPENDED: "bg-red-100 text-red-700",
}

const roleOptions: OrganizationRole[] = [
  OrganizationRole.ADMIN,
  OrganizationRole.MEMBER,
  OrganizationRole.VIEWER,
]

export default function MembersPage() {
  const { user } = useAuth()
  const { currentOrganization, canManageMembers, isOwner } = useOrganization()
  const params = useParams()
  const locale = (params?.locale as string) || "en"

  const [members, setMembers] = useState<OrganizationMemberWithUserDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")

  // Edit member state
  const [editingMember, setEditingMember] = useState<OrganizationMemberWithUserDto | null>(null)
  const [newRole, setNewRole] = useState<OrganizationRole>(OrganizationRole.MEMBER)
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchMembers = async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const data = await apiClient.getOrganizationMembers(currentOrganization.id)
      setMembers(data)
    } catch (err) {
      console.error("Failed to fetch members:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganization])

  const handleUpdateRole = async () => {
    if (!currentOrganization || !editingMember) return

    setIsUpdating(true)
    try {
      await apiClient.updateOrganizationMember(currentOrganization.id, editingMember.userId, {
        role: newRole,
      })
      setEditingMember(null)
      await fetchMembers()
    } catch (err) {
      console.error("Failed to update member:", err)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRemoveMember = async (userId: string) => {
    if (!currentOrganization) return
    if (!confirm("Are you sure you want to remove this member?")) return

    try {
      await apiClient.removeOrganizationMember(currentOrganization.id, userId)
      await fetchMembers()
    } catch (err) {
      console.error("Failed to remove member:", err)
    }
  }

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      (member.user?.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (member.user?.email?.toLowerCase() || "").includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === "all" || member.role === roleFilter
    return matchesSearch && matchesRole
  })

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
        <div className="h-96 animate-pulse rounded-2xl bg-gray-200" />
      </div>
    )
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">No Organization</h2>
          <p className="text-gray-600">Create an organization to manage members</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-primary text-3xl font-bold text-gray-900">Members</h1>
          <p className="mt-1 text-gray-600">Manage organization members and their roles</p>
        </div>
        {canManageMembers && (
          <Link href={`/${locale}/dashboard/invitations`}>
            <Button>
              <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                />
              </svg>
              Invite Member
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-4">
        <div className="min-w-[200px] flex-1">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
        >
          <option value="all">All Roles</option>
          <option value="OWNER">Owner</option>
          <option value="ADMIN">Admin</option>
          <option value="MEMBER">Member</option>
          <option value="VIEWER">Viewer</option>
        </select>
      </div>

      {/* Members Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Member</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Role</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Joined</th>
                {canManageMembers && (
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => (
                <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={member.user?.image}
                        fallback={member.user?.name?.[0] || member.user?.email?.[0] || "?"}
                        size="sm"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {member.user?.name || "Unknown"}
                          {member.userId === user?.id && (
                            <span className="ml-2 text-xs text-gray-500">(You)</span>
                          )}
                        </p>
                        <p className="text-sm text-gray-500">{member.user?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        roleColors[member.role as keyof typeof roleColors]
                      }`}
                    >
                      {member.role}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statusColors[member.status as keyof typeof statusColors] ||
                        statusColors.ACTIVE
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">{formatDate(member.joinedAt)}</td>
                  {canManageMembers && (
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Can't edit owner or yourself */}
                        {member.role !== "OWNER" && member.userId !== user?.id && isOwner && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingMember(member)
                              setNewRole(member.role as OrganizationRole)
                            }}
                          >
                            Edit
                          </Button>
                        )}
                        {member.role !== "OWNER" && member.userId !== user?.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleRemoveMember(member.userId)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredMembers.length === 0 && (
          <div className="py-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            <p className="mt-4 text-gray-500">No members found</p>
          </div>
        )}
      </CardContainer>

      {/* Edit Role Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <CardContainer padding="lg" shadow="xl" className="w-full max-w-md">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Edit Member Role</h2>
              <button
                onClick={() => setEditingMember(null)}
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

            <div className="mb-6">
              <div className="flex items-center gap-3">
                <Avatar
                  src={editingMember.user?.image}
                  fallback={editingMember.user?.name?.[0] || "?"}
                  size="md"
                />
                <div>
                  <p className="font-medium text-gray-900">{editingMember.user?.name}</p>
                  <p className="text-sm text-gray-500">{editingMember.user?.email}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as OrganizationRole)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
                >
                  {roleOptions.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setEditingMember(null)}
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateRole} disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContainer>
        </div>
      )}
    </div>
  )
}
