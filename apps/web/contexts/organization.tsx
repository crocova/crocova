"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

import type { OrganizationDto, OrganizationWithUserRoleDto } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

import { useAuth } from "./auth"

interface EffectivePermission {
  resource: string
  action: string
  allowed: boolean
  source: string
}

interface OrganizationContextType {
  // Current organization
  currentOrganization: OrganizationDto | null
  // All organizations the user belongs to
  organizations: OrganizationWithUserRoleDto[]
  // Loading states
  isLoading: boolean
  isInitialized: boolean
  // Error state
  error: string | null
  // Actions
  switchOrganization: (organizationId: string) => Promise<void>
  refreshOrganization: () => Promise<void>
  refreshOrganizations: () => Promise<void>
  // Helpers
  isOwner: boolean
  isAdmin: boolean
  canManageMembers: boolean
  canManageTeams: boolean
  canManageEmailTemplates: boolean
  // Effective permissions for fine-grained checks
  effectivePermissions: EffectivePermission[]
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

export function OrganizationProvider({ children }: { readonly children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth()
  const notify = useNotification()
  const t = useTranslations()

  const [currentOrganization, setCurrentOrganization] = useState<OrganizationDto | null>(null)
  const [organizations, setOrganizations] = useState<OrganizationWithUserRoleDto[]>([])
  const [effectivePermissions, setEffectivePermissions] = useState<EffectivePermission[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Permission helpers derived from ownerId + effective permissions
  const isOwner = currentOrganization?.ownerId === user?.id
  // isAdmin = owner OR has MANAGE on ORGANIZATION_SETTINGS
  const isAdmin = useMemo(
    () =>
      isOwner ||
      effectivePermissions.some(
        (p) => p.resource === "ORGANIZATION_SETTINGS" && p.action === "MANAGE" && p.allowed
      ),
    [isOwner, effectivePermissions]
  )
  const canManageMembers = useMemo(
    () =>
      isOwner ||
      effectivePermissions.some(
        (p) => p.resource === "ORGANIZATION_MEMBER" && p.action === "MANAGE" && p.allowed
      ),
    [isOwner, effectivePermissions]
  )
  const canManageTeams = useMemo(
    () =>
      isOwner ||
      effectivePermissions.some((p) => p.resource === "TEAM" && p.action === "MANAGE" && p.allowed),
    [isOwner, effectivePermissions]
  )
  const canManageEmailTemplates = useMemo(
    () =>
      isOwner ||
      effectivePermissions.some(
        (p) => p.resource === "EMAIL_TEMPLATE" && p.action === "MANAGE" && p.allowed
      ),
    [isOwner, effectivePermissions]
  )

  // Fetch effective permissions for the current org
  const fetchEffectivePermissions = useCallback(
    async (orgId: string) => {
      if (!user) return
      try {
        const perms = await apiClient.getEffectivePermissions(orgId, user.id)
        setEffectivePermissions(perms)
      } catch (err) {
        console.error("Failed to fetch effective permissions:", err)
        notify.error(t("notifications.fetchFailed"))
        setEffectivePermissions([])
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
    [user]
  )

  // Fetch all organizations the user belongs to
  const fetchOrganizations = useCallback(async () => {
    if (!user) return

    try {
      const orgs = await apiClient.getMyOrganizations()
      setOrganizations(orgs)
      return orgs
    } catch (err) {
      console.error("Failed to fetch organizations:", err)
      setError("Failed to load organizations")
      return []
    }
  }, [user])

  // Fetch current organization
  const fetchCurrentOrganization = useCallback(async () => {
    if (!user) return

    try {
      const org = await apiClient.getCurrentOrganization()
      setCurrentOrganization(org)
      return org
    } catch (err) {
      console.error("Failed to fetch current organization:", err)
      notify.error(t("notifications.fetchFailed"))
      return null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [user])

  // Initialize organization data when user is available
  useEffect(() => {
    const initialize = async () => {
      if (authLoading) return
      if (!user) {
        setCurrentOrganization(null)
        setOrganizations([])
        setIsLoading(false)
        setIsInitialized(true)
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const [orgs, currentOrg] = await Promise.all([
          fetchOrganizations(),
          fetchCurrentOrganization(),
        ])

        // If user has orgs but no current org set, use the first one
        if (orgs && orgs.length > 0 && !currentOrg) {
          await switchOrganization(orgs[0].id)
        } else if (currentOrg) {
          // Fetch permissions for the current org
          await fetchEffectivePermissions(currentOrg.id)
        }
      } catch (err) {
        console.error("Failed to initialize organizations:", err)
        setError("Failed to initialize organizations")
      } finally {
        setIsLoading(false)
        setIsInitialized(true)
      }
    }

    initialize()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- switchOrganization and fetchEffectivePermissions are stable
  }, [user, authLoading, fetchOrganizations, fetchCurrentOrganization, fetchEffectivePermissions])

  // Switch to a different organization
  const switchOrganization = async (organizationId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await apiClient.switchOrganization(organizationId)

      // Refresh current organization
      const org = await apiClient.getOrganization(organizationId)
      setCurrentOrganization(org)

      // Fetch permissions for the new org
      await fetchEffectivePermissions(organizationId)
    } catch (err) {
      console.error("Failed to switch organization:", err)
      setError("Failed to switch organization")
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  // Refresh current organization data
  const refreshOrganization = async () => {
    if (currentOrganization) {
      const org = await apiClient.getOrganization(currentOrganization.id)
      setCurrentOrganization(org)
    }
  }

  // Refresh organizations list
  const refreshOrganizations = async () => {
    await fetchOrganizations()
  }

  const value: OrganizationContextType = {
    currentOrganization,
    organizations,
    isLoading,
    isInitialized,
    error,
    switchOrganization,
    refreshOrganization,
    refreshOrganizations,
    isOwner,
    isAdmin,
    canManageMembers,
    canManageTeams,
    canManageEmailTemplates,
    effectivePermissions,
  }

  return <OrganizationContext.Provider value={value}>{children}</OrganizationContext.Provider>
}

export function useOrganization() {
  const context = useContext(OrganizationContext)
  if (context === undefined) {
    throw new Error("useOrganization must be used within an OrganizationProvider")
  }
  return context
}
