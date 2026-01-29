"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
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

const initialFormState: RoleFormState = {
  name: "",
  description: "",
  color: "#6366F1",
  resourcePermissions: [],
}

function NewRoleContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization, isAdmin } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Form state
  const [formState, setFormState] = useState<RoleFormState>(initialFormState)
  const [errors, setErrors] = useState<RoleFormErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  // Permission metadata
  const [permissionResources, setPermissionResources] = useState<PermissionResourceInfo[]>([])
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true)

  // Fetch permission metadata (resources only - actions are now None/Viewer/Manager)
  const fetchPermissionMetadata = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoadingPermissions(true)
      const resourcesData = await apiClient.getPermissionResources(currentOrganization.id)
      setPermissionResources(resourcesData)
    } catch (error) {
      console.error("Failed to fetch permission metadata:", error)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoadingPermissions(false)
    }
  }, [currentOrganization, notify, t])

  useEffect(() => {
    fetchPermissionMetadata()
  }, [fetchPermissionMetadata])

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

    if (!validateForm() || !currentOrganization) return

    setIsSaving(true)
    try {
      const role = await apiClient.createRole(currentOrganization.id, {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        color: formState.color,
        resourcePermissions: formState.resourcePermissions,
      })

      notify.success(t("rolesManagement.roleCreated"))
      router.push(`/${locale}/dashboard/roles?highlight=${role.id}`)
    } catch (error) {
      console.error("Failed to create role:", error)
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

  // Check if form is dirty (any changes from initial)
  const isDirty =
    formState.name !== initialFormState.name ||
    formState.description !== initialFormState.description ||
    formState.color !== initialFormState.color ||
    formState.resourcePermissions.length > 0

  return (
    <RoleFormTemplate
      mode="create"
      formState={formState}
      errors={errors}
      permissionResources={permissionResources}
      isLoading={isLoadingPermissions}
      isSaving={isSaving}
      isDirty={isDirty}
      onFieldChange={handleFieldChange}
      onPermissionLevelChange={handlePermissionLevelChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function NewRoleClient() {
  return (
    <Suspense fallback={null}>
      <NewRoleContent />
    </Suspense>
  )
}
