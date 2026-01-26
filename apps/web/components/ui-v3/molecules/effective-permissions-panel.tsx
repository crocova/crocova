"use client"

import { PERMISSION_GROUPS } from "@/lib/constants/permission-groups"
import { useTranslations } from "@/lib/i18n"
import type { EffectivePermission } from "@/types/role"

import { Badge } from "../atoms/badge"
import { Heading } from "../atoms/heading"

interface EffectivePermissionsPanelProps {
  readonly permissions: EffectivePermission[]
  readonly isLoading: boolean
}

function getSourceLabel(source: EffectivePermission["source"]): string {
  switch (source) {
    case "role":
      return "Role"
    case "custom_role":
      return "Custom Role"
    case "user_override":
      return "Override"
  }
}

function getSourceVariant(source: EffectivePermission["source"]): "info" | "neutral" | "warning" {
  switch (source) {
    case "role":
      return "info"
    case "custom_role":
      return "neutral"
    case "user_override":
      return "warning"
  }
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 3 }).map((_, groupIndex) => (
        <div key={groupIndex} className="space-y-3">
          <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3"
              >
                <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                <div className="flex items-center gap-2">
                  <div className="h-5 w-16 animate-pulse rounded-full bg-gray-200" />
                  <div className="h-5 w-20 animate-pulse rounded-full bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function EffectivePermissionsPanel({
  permissions,
  isLoading,
}: EffectivePermissionsPanelProps) {
  const t = useTranslations()

  if (isLoading) {
    return <LoadingSkeleton />
  }

  if (permissions.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12">
        <p className="text-sm text-gray-500">
          {t("rolesManagement.effectivePermissions.noPermissions")}
        </p>
      </div>
    )
  }

  // Group permissions by resource, organized by PERMISSION_GROUPS
  const permissionsByResource = new Map<string, EffectivePermission[]>()
  for (const perm of permissions) {
    const existing = permissionsByResource.get(perm.resource) ?? []
    existing.push(perm)
    permissionsByResource.set(perm.resource, existing)
  }

  return (
    <div className="space-y-6">
      {PERMISSION_GROUPS.map((group) => {
        const groupPermissions = group.resources.flatMap(
          (resource) => permissionsByResource.get(resource) ?? []
        )

        if (groupPermissions.length === 0) {
          return null
        }

        return (
          <div key={group.id} className="space-y-2">
            <Heading level={3} size="sm">
              {t(group.labelKey)}
            </Heading>
            <div className="space-y-1">
              {groupPermissions.map((perm) => (
                <div
                  key={`${perm.resource}-${perm.action}`}
                  className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2.5"
                >
                  <span className="text-sm text-gray-700">
                    {perm.resource}
                    <span className="mx-1.5 text-gray-400">/</span>
                    <span className="font-medium">{perm.action}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant={perm.allowed ? "success" : "error"} size="sm">
                      {perm.allowed ? "Allowed" : "Denied"}
                    </Badge>
                    <Badge variant={getSourceVariant(perm.source)} size="sm">
                      {getSourceLabel(perm.source)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
