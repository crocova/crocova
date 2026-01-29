"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  RoleFormTemplate,
  type RoleFormErrors,
  type RoleFormState,
} from "@/components/ui-v3/templates/role-form-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { PermissionLevel, PermissionResource, PermissionResourceInfo } from "@/types/role"

function EditRoleContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const roleId = routeParams.roleId as string
  const { currentOrganization, isAdmin } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Form state
  const [formState, setFormState] = useState<RoleFormState>({
    name: "",
    description: "",
    color: "#6366F1",
    resourcePermissions: [],
  })
  const [originalState, setOriginalState] = useState<RoleFormState | null>(null)
  const [errors, setErrors] = useState<RoleFormErrors>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSystemRole, setIsSystemRole] = useState(false)

  // Permission metadata
  const [permissionResources, setPermissionResources] = useState<PermissionResourceInfo[]>([])

  // Calculate dirty state
  const isDirty = useMemo(() => {
    if (!originalState) return false
    return (
      formState.name !== originalState.name ||
      formState.description !== originalState.description ||
      formState.color !== originalState.color ||
      JSON.stringify(formState.resourcePermissions) !==
        JSON.stringify(originalState.resourcePermissions)
    )
  }, [formState, originalState])

  // Fetch role data and permission metadata
  const fetchData = useCallback(async () => {
    if (!currentOrganization || !roleId) return

    try {
      setIsLoading(true)
      const [roleData, resourcesData] = await Promise.all([
        apiClient.getRole(currentOrganization.id, roleId),
        apiClient.getPermissionResources(currentOrganization.id),
      ])

      setPermissionResources(resourcesData)
      setIsSystemRole(roleData.isSystem)

      // Use resourcePermissions from the API response (filter out NONE entries)
      const newFormState: RoleFormState = {
        name: roleData.name,
        description: roleData.description || "",
        color: roleData.color || "#6366F1",
        resourcePermissions: roleData.resourcePermissions.filter((p) => p.level !== "NONE"),
      }

      setFormState(newFormState)
      setOriginalState(newFormState)
    } catch (error) {
      console.error("Failed to fetch role:", error)
      notify.error(t("notifications.fetchFailed"))
      router.back()
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, roleId, notify, router, t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Check admin permission
  useEffect(() => {
    if (!isAdmin && currentOrganization) {
      router.replace(`/${locale}/dashboard/roles`)
    }
  }, [isAdmin, currentOrganization, router, locale])

  // Handler functions
  const handleFieldChange = <K extends keyof RoleFormState>(field: K, value: RoleFormState[K]) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    // Clear error when field is changed
    if (field === "name" && errors.name) {
      setErrors((prev) => ({ ...prev, name: undefined }))
    }
  }

  const handlePermissionLevelChange = useCallback((resource: string, level: PermissionLevel) => {
    setFormState((prev) => {
      // Remove any existing permission for this resource
      const filtered = prev.resourcePermissions.filter((p) => p.resource !== resource)

      // If level is NONE, just return filtered list (no entry for this resource)
      if (level === "NONE") {
        return { ...prev, resourcePermissions: filtered }
      }

      // Add the new permission level
      return {
        ...prev,
        resourcePermissions: [...filtered, { resource: resource as PermissionResource, level }],
      }
    })
    // Clear permissions error when changing
    setErrors((prev) => ({ ...prev, permissions: undefined }))
  }, [])

  const validateForm = (): boolean => {
    const newErrors: RoleFormErrors = {}

    if (!formState.name.trim()) {
      newErrors.name = t("rolesManagement.validation.nameRequired")
    } else if (formState.name.trim().length > 100) {
      newErrors.name = t("rolesManagement.validation.nameTooLong")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !currentOrganization || isSystemRole) return

    setIsSaving(true)
    try {
      // Update role metadata
      await apiClient.updateRole(currentOrganization.id, roleId, {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        color: formState.color,
      })

      // Update permissions (only for non-system roles)
      if (!isSystemRole) {
        await apiClient.updateRolePermissions(
          currentOrganization.id,
          roleId,
          formState.resourcePermissions
        )
      }

      notify.success(t("rolesManagement.roleUpdated"))
      router.push(`/${locale}/dashboard/roles?highlight=${roleId}`)
    } catch (error) {
      console.error("Failed to update role:", error)
      notify.error(t("notifications.saveFailed"))
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    router.back()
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
    <RoleFormTemplate
      mode="edit"
      roleId={roleId}
      isSystemRole={isSystemRole}
      formState={formState}
      errors={errors}
      permissionResources={permissionResources}
      isLoading={isLoading}
      isSaving={isSaving}
      isDirty={isDirty}
      onFieldChange={handleFieldChange}
      onPermissionLevelChange={handlePermissionLevelChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function EditRoleClient() {
  return (
    <Suspense fallback={null}>
      <EditRoleContent />
    </Suspense>
  )
}
