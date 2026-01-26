"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { OrganizationMemberWithUserDto } from "@crocova/types"

import { MembersTemplate } from "@/components/ui-v3/templates"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { EffectivePermission, RoleSelectOption } from "@/types/role"

export function MembersClient() {
  const { user } = useAuth()
  const { currentOrganization, canManageMembers, isOwner } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const params = useParams()
  const router = useRouter()
  const locale = (params?.locale as string) || "en"

  const [members, setMembers] = useState<OrganizationMemberWithUserDto[]>([])
  const [availableRoles, setAvailableRoles] = useState<RoleSelectOption[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("") // What user types
  const [searchQuery, setSearchQuery] = useState("") // Applied search
  const [roleFilter, setRoleFilter] = useState<string>("all")

  // Edit member state
  const [editingMember, setEditingMember] = useState<OrganizationMemberWithUserDto | null>(null)
  const [newRoleId, setNewRoleId] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Remove member modal state
  const [removingMember, setRemovingMember] = useState<OrganizationMemberWithUserDto | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)

  // Effective permissions state
  const [viewingPermissionsMember, setViewingPermissionsMember] =
    useState<OrganizationMemberWithUserDto | null>(null)
  const [effectivePermissions, setEffectivePermissions] = useState<EffectivePermission[]>([])
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false)

  const fetchMembers = async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const [membersData, rolesData] = await Promise.all([
        apiClient.getOrganizationMembers(currentOrganization.id),
        apiClient.getSelectableRoles(currentOrganization.id),
      ])
      setMembers(membersData)
      setAvailableRoles(rolesData)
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
    if (!currentOrganization || !editingMember || !newRoleId) return

    setIsUpdating(true)
    try {
      await apiClient.updateOrganizationMember(currentOrganization.id, editingMember.userId, {
        customRoleId: newRoleId,
      })
      setEditingMember(null)
      setNewRoleId(null)
      await fetchMembers()
    } catch (err) {
      console.error("Failed to update member:", err)
      notify.error(t("notifications.updateFailed"))
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRemoveMember = (userId: string) => {
    const member = members.find((m) => m.userId === userId)
    if (member) {
      setRemovingMember(member)
    }
  }

  const handleConfirmRemoveMember = async () => {
    if (!currentOrganization || !removingMember) return

    setIsRemoving(true)
    try {
      await apiClient.removeOrganizationMember(currentOrganization.id, removingMember.userId)
      setRemovingMember(null)
      await fetchMembers()
    } catch (err) {
      console.error("Failed to remove member:", err)
      notify.error(t("notifications.deleteFailed"))
    } finally {
      setIsRemoving(false)
    }
  }

  const handleCloseRemoveModal = () => {
    setRemovingMember(null)
  }

  const handleViewPermissions = async (member: OrganizationMemberWithUserDto) => {
    if (!currentOrganization) return

    setViewingPermissionsMember(member)
    setIsLoadingPermissions(true)
    try {
      const permissions = await apiClient.getEffectivePermissions(
        currentOrganization.id,
        member.userId
      )
      setEffectivePermissions(permissions)
    } catch (err) {
      console.error("Failed to fetch effective permissions:", err)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoadingPermissions(false)
    }
  }

  const handleClosePermissionsModal = () => {
    setViewingPermissionsMember(null)
    setEffectivePermissions([])
  }

  const handleEditMember = (member: OrganizationMemberWithUserDto) => {
    setEditingMember(member)
    // Set the current role as default selection
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const memberWithCustomRole = member as any
    if (memberWithCustomRole.customRole?.id) {
      setNewRoleId(memberWithCustomRole.customRole.id)
    } else if (availableRoles.length > 0) {
      // Default to first available role if member has no custom role
      setNewRoleId(availableRoles[0].id)
    }
  }

  const handleCloseEditModal = () => {
    setEditingMember(null)
    setNewRoleId(null)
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const memberWithCustomRole = member as any
    const matchesSearch =
      (member.user?.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (member.user?.email?.toLowerCase() || "").includes(searchQuery.toLowerCase())
    // Filter by custom role name or legacy role
    const memberRoleName = memberWithCustomRole.customRole?.name || member.role
    const matchesRole = roleFilter === "all" || memberRoleName === roleFilter
    return matchesSearch && matchesRole
  })

  // Build role filter options from available roles
  const roleFilterOptions = [
    { value: "all", label: t("roles.allRoles") },
    ...availableRoles.map((role) => ({
      value: role.name,
      label: role.name,
    })),
  ]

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
      roleFilterOptions={roleFilterOptions}
      canManageMembers={canManageMembers}
      isOwner={isOwner}
      editingMember={editingMember}
      newRoleId={newRoleId}
      availableRoles={availableRoles}
      isUpdating={isUpdating}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      onRoleFilterChange={setRoleFilter}
      onInviteClick={handleInviteClick}
      onEditMember={handleEditMember}
      onCloseEditModal={handleCloseEditModal}
      onNewRoleIdChange={setNewRoleId}
      onUpdateRole={handleUpdateRole}
      onRemoveMember={handleRemoveMember}
      onClearFilters={handleClearFilters}
      removingMember={removingMember}
      isRemoving={isRemoving}
      onConfirmRemoveMember={handleConfirmRemoveMember}
      onCloseRemoveModal={handleCloseRemoveModal}
      viewingPermissionsMember={viewingPermissionsMember}
      effectivePermissions={effectivePermissions}
      isLoadingPermissions={isLoadingPermissions}
      onViewPermissions={handleViewPermissions}
      onClosePermissionsModal={handleClosePermissionsModal}
    />
  )
}
