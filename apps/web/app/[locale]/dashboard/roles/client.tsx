"use client"

import { useCallback, useEffect, useState } from "react"

import { RolesListTemplate } from "@/components/ui-v3/templates/roles-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  CreateRolePermissionDto,
  PermissionAction,
  PermissionActionInfo,
  PermissionResource,
  PermissionResourceInfo,
  RoleWithMemberCountDto,
  RoleWithPermissionsDto,
} from "@/types/role"

export function RolesClient() {
  const { currentOrganization, isAdmin } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Data state
  const [roles, setRoles] = useState<RoleWithMemberCountDto[]>([])
  const [permissionResources, setPermissionResources] = useState<PermissionResourceInfo[]>([])
  const [permissionActions, setPermissionActions] = useState<PermissionActionInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modal state
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showDuplicateModal, setShowDuplicateModal] = useState(false)
  const [editingRole, setEditingRole] = useState<RoleWithPermissionsDto | null>(null)
  const [deletingRole, setDeletingRole] = useState<RoleWithMemberCountDto | null>(null)
  const [duplicatingRole, setDuplicatingRole] = useState<RoleWithMemberCountDto | null>(null)

  // Form state
  const [formName, setFormName] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [formColor, setFormColor] = useState("#6366F1")
  const [formIsDefault, setFormIsDefault] = useState(false)
  const [formPermissions, setFormPermissions] = useState<CreateRolePermissionDto[]>([])
  const [duplicateName, setDuplicateName] = useState("")

  // Action state
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDuplicating, setIsDuplicating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch data
  const fetchRoles = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const [rolesData, resourcesData, actionsData] = await Promise.all([
        apiClient.getRoles(currentOrganization.id),
        apiClient.getPermissionResources(currentOrganization.id),
        apiClient.getPermissionActions(currentOrganization.id),
      ])
      setRoles(rolesData)
      setPermissionResources(resourcesData)
      setPermissionActions(actionsData)
    } catch (err) {
      console.error("Failed to fetch roles:", err)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, notify, t])

  useEffect(() => {
    fetchRoles()
  }, [fetchRoles])

  // Reset form
  const resetForm = useCallback(() => {
    setFormName("")
    setFormDescription("")
    setFormColor("#6366F1")
    setFormIsDefault(false)
    setFormPermissions([])
    setError(null)
  }, [])

  // Create modal handlers
  const handleOpenCreateModal = useCallback(() => {
    resetForm()
    setShowCreateModal(true)
  }, [resetForm])

  const handleCloseCreateModal = useCallback(() => {
    setShowCreateModal(false)
    resetForm()
  }, [resetForm])

  // Edit modal handlers
  const handleOpenEditModal = useCallback(
    async (role: RoleWithMemberCountDto) => {
      if (!currentOrganization) return

      try {
        const roleWithPermissions = await apiClient.getRole(currentOrganization.id, role.id)
        setEditingRole(roleWithPermissions)
        setFormName(roleWithPermissions.name)
        setFormDescription(roleWithPermissions.description || "")
        setFormColor(roleWithPermissions.color || "#6366F1")
        setFormIsDefault(roleWithPermissions.isDefault)
        setFormPermissions(
          roleWithPermissions.permissions.map((p) => ({
            action: p.action,
            resource: p.resource,
            conditions: p.conditions || undefined,
            fields: p.fields,
            inverted: p.inverted,
          }))
        )
        setError(null)
        setShowEditModal(true)
      } catch (err) {
        console.error("Failed to fetch role:", err)
        notify.error(t("notifications.fetchFailed"))
      }
    },
    [currentOrganization, notify, t]
  )

  const handleCloseEditModal = useCallback(() => {
    setShowEditModal(false)
    setEditingRole(null)
    resetForm()
  }, [resetForm])

  // Delete modal handlers
  const handleOpenDeleteConfirm = useCallback((role: RoleWithMemberCountDto) => {
    setDeletingRole(role)
    setError(null)
    setShowDeleteConfirm(true)
  }, [])

  const handleCloseDeleteConfirm = useCallback(() => {
    setShowDeleteConfirm(false)
    setDeletingRole(null)
    setError(null)
  }, [])

  // Duplicate modal handlers
  const handleOpenDuplicateModal = useCallback((role: RoleWithMemberCountDto) => {
    setDuplicatingRole(role)
    setDuplicateName(`${role.name} (Copy)`)
    setError(null)
    setShowDuplicateModal(true)
  }, [])

  const handleCloseDuplicateModal = useCallback(() => {
    setShowDuplicateModal(false)
    setDuplicatingRole(null)
    setDuplicateName("")
    setError(null)
  }, [])

  // Permission toggle
  const handlePermissionToggle = useCallback((resource: string, action: string) => {
    setFormPermissions((prev) => {
      const existing = prev.find((p) => p.resource === resource && p.action === action)
      if (existing) {
        // Remove the permission
        return prev.filter((p) => !(p.resource === resource && p.action === action))
      } else {
        // Add the permission
        return [
          ...prev,
          {
            action: action as PermissionAction,
            resource: resource as PermissionResource,
            inverted: false,
          },
        ]
      }
    })
  }, [])

  // Create role
  const handleCreateRole = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!currentOrganization) return

      setIsSaving(true)
      setError(null)

      try {
        await apiClient.createRole(currentOrganization.id, {
          name: formName.trim(),
          description: formDescription.trim() || undefined,
          color: formColor,
          isDefault: formIsDefault,
          permissions: formPermissions,
        })
        notify.success(t("rolesManagement.roleCreated"))
        handleCloseCreateModal()
        await fetchRoles()
      } catch (err) {
        console.error("Failed to create role:", err)
        const message = err instanceof Error ? err.message : t("notifications.saveFailed")
        setError(message)
      } finally {
        setIsSaving(false)
      }
    },
    [
      currentOrganization,
      formName,
      formDescription,
      formColor,
      formIsDefault,
      formPermissions,
      notify,
      t,
      handleCloseCreateModal,
      fetchRoles,
    ]
  )

  // Update role
  const handleUpdateRole = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!currentOrganization || !editingRole) return

      setIsSaving(true)
      setError(null)

      try {
        // Update role metadata
        await apiClient.updateRole(currentOrganization.id, editingRole.id, {
          name: formName.trim(),
          description: formDescription.trim() || undefined,
          color: formColor,
          isDefault: formIsDefault,
        })

        // Update permissions (only for non-system roles)
        if (!editingRole.isSystem) {
          await apiClient.updateRolePermissions(
            currentOrganization.id,
            editingRole.id,
            formPermissions
          )
        }

        notify.success(t("rolesManagement.roleUpdated"))
        handleCloseEditModal()
        await fetchRoles()
      } catch (err) {
        console.error("Failed to update role:", err)
        const message = err instanceof Error ? err.message : t("notifications.saveFailed")
        setError(message)
      } finally {
        setIsSaving(false)
      }
    },
    [
      currentOrganization,
      editingRole,
      formName,
      formDescription,
      formColor,
      formIsDefault,
      formPermissions,
      notify,
      t,
      handleCloseEditModal,
      fetchRoles,
    ]
  )

  // Delete role
  const handleDeleteRole = useCallback(async () => {
    if (!currentOrganization || !deletingRole) return

    setIsDeleting(true)
    setError(null)

    try {
      await apiClient.deleteRole(currentOrganization.id, deletingRole.id)
      notify.success(t("rolesManagement.roleDeleted"))
      handleCloseDeleteConfirm()
      await fetchRoles()
    } catch (err) {
      console.error("Failed to delete role:", err)
      const message = err instanceof Error ? err.message : t("notifications.deleteFailed")
      setError(message)
    } finally {
      setIsDeleting(false)
    }
  }, [currentOrganization, deletingRole, notify, t, handleCloseDeleteConfirm, fetchRoles])

  // Duplicate role
  const handleDuplicateRole = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!currentOrganization || !duplicatingRole) return

      setIsDuplicating(true)
      setError(null)

      try {
        await apiClient.duplicateRole(
          currentOrganization.id,
          duplicatingRole.id,
          duplicateName.trim()
        )
        notify.success(t("rolesManagement.roleDuplicated"))
        handleCloseDuplicateModal()
        await fetchRoles()
      } catch (err) {
        console.error("Failed to duplicate role:", err)
        const message = err instanceof Error ? err.message : t("notifications.saveFailed")
        setError(message)
      } finally {
        setIsDuplicating(false)
      }
    },
    [
      currentOrganization,
      duplicatingRole,
      duplicateName,
      notify,
      t,
      handleCloseDuplicateModal,
      fetchRoles,
    ]
  )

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
    <RolesListTemplate
      roles={roles}
      permissionResources={permissionResources}
      permissionActions={permissionActions}
      isLoading={isLoading}
      canManageRoles={isAdmin}
      showCreateModal={showCreateModal}
      showEditModal={showEditModal}
      showDeleteConfirm={showDeleteConfirm}
      showDuplicateModal={showDuplicateModal}
      editingRole={editingRole}
      deletingRole={deletingRole}
      formName={formName}
      formDescription={formDescription}
      formColor={formColor}
      formIsDefault={formIsDefault}
      formPermissions={formPermissions}
      duplicateName={duplicateName}
      isSaving={isSaving}
      isDeleting={isDeleting}
      isDuplicating={isDuplicating}
      error={error}
      onOpenCreateModal={handleOpenCreateModal}
      onCloseCreateModal={handleCloseCreateModal}
      onOpenEditModal={handleOpenEditModal}
      onCloseEditModal={handleCloseEditModal}
      onOpenDeleteConfirm={handleOpenDeleteConfirm}
      onCloseDeleteConfirm={handleCloseDeleteConfirm}
      onOpenDuplicateModal={handleOpenDuplicateModal}
      onCloseDuplicateModal={handleCloseDuplicateModal}
      onNameChange={setFormName}
      onDescriptionChange={setFormDescription}
      onColorChange={setFormColor}
      onIsDefaultChange={setFormIsDefault}
      onPermissionToggle={handlePermissionToggle}
      onDuplicateNameChange={setDuplicateName}
      onCreateRole={handleCreateRole}
      onUpdateRole={handleUpdateRole}
      onDeleteRole={handleDeleteRole}
      onDuplicateRole={handleDuplicateRole}
    />
  )
}
