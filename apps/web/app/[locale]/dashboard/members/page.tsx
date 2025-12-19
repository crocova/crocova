"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { OrganizationRole, type OrganizationMemberWithUserDto } from "@crocova/types"

import { MembersTemplate } from "@/components/ui-v3/templates"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

export default function MembersPage() {
  const { user } = useAuth()
  const { currentOrganization, canManageMembers, isOwner } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const params = useParams()
  const router = useRouter()
  const locale = (params?.locale as string) || "en"

  const [members, setMembers] = useState<OrganizationMemberWithUserDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("") // What user types
  const [searchQuery, setSearchQuery] = useState("") // Applied search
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
      notify.error(t("notifications.fetchFailed"))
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
      notify.error(t("notifications.updateFailed"))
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
      notify.error(t("notifications.deleteFailed"))
    }
  }

  const handleEditMember = (member: OrganizationMemberWithUserDto) => {
    setEditingMember(member)
    setNewRole(member.role as OrganizationRole)
  }

  const handleCloseEditModal = () => {
    setEditingMember(null)
  }

  const handleInviteClick = () => {
    router.push(`/${locale}/dashboard/invitations`)
  }

  // Search handler - applies the search input
  const handleSearch = useCallback(() => {
    setSearchQuery(searchInput)
  }, [searchInput])

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSearchInput("")
    setSearchQuery("")
    setRoleFilter("all")
  }, [])

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      (member.user?.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (member.user?.email?.toLowerCase() || "").includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === "all" || member.role === roleFilter
    return matchesSearch && matchesRole
  })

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
    <MembersTemplate
      members={members}
      filteredMembers={filteredMembers}
      currentUserId={user?.id}
      totalMembers={members.length}
      isLoading={isLoading}
      searchQuery={searchInput}
      roleFilter={roleFilter}
      canManageMembers={canManageMembers}
      isOwner={isOwner}
      editingMember={editingMember}
      newRole={newRole}
      isUpdating={isUpdating}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      onRoleFilterChange={setRoleFilter}
      onInviteClick={handleInviteClick}
      onEditMember={handleEditMember}
      onCloseEditModal={handleCloseEditModal}
      onNewRoleChange={setNewRole}
      onUpdateRole={handleUpdateRole}
      onRemoveMember={handleRemoveMember}
      onClearFilters={handleClearFilters}
    />
  )
}
