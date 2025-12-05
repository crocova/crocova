"use client"

import React, { createContext, useCallback, useContext, useEffect, useState } from "react"

import type { OrganizationDto, OrganizationRole } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

import { useAuth } from "./auth"

interface OrganizationContextType {
  // Current organization
  currentOrganization: OrganizationDto | null
  // All organizations the user belongs to
  organizations: (OrganizationDto & { userRole: OrganizationRole })[]
  // Current user's role in the current organization
  currentRole: OrganizationRole | null
  // Loading states
  isLoading: boolean
  isInitialized: boolean
  // Error state
  error: string | null
  // Actions
  switchOrganization: (organizationId: string) => Promise<void>
  createOrganization: (name: string, description?: string) => Promise<OrganizationDto>
  refreshOrganization: () => Promise<void>
  refreshOrganizations: () => Promise<void>
  // Helpers
  isOwner: boolean
  isAdmin: boolean
  canManageMembers: boolean
  canManageTeams: boolean
  canManageEmailTemplates: boolean
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

export function OrganizationProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth()
  const notify = useNotification()
  const t = useTranslations()

  const [currentOrganization, setCurrentOrganization] = useState<OrganizationDto | null>(null)
  const [organizations, setOrganizations] = useState<
    (OrganizationDto & { userRole: OrganizationRole })[]
  >([])
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Find current user's role in the current organization
  const currentRole =
    organizations.find((org) => org.id === currentOrganization?.id)?.userRole || null

  // Permission helpers
  const isOwner = currentRole === "OWNER"
  const isAdmin = currentRole === "OWNER" || currentRole === "ADMIN"
  const canManageMembers = isAdmin
  const canManageTeams = isAdmin
  const canManageEmailTemplates = isAdmin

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
  }, [user, authLoading, fetchOrganizations, fetchCurrentOrganization])

  // Switch to a different organization
  const switchOrganization = async (organizationId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await apiClient.switchOrganization(organizationId)

      // Refresh current organization
      const org = await apiClient.getOrganization(organizationId)
      setCurrentOrganization(org)
    } catch (err) {
      console.error("Failed to switch organization:", err)
      setError("Failed to switch organization")
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  // Create a new organization
  const createOrganization = async (name: string, description?: string) => {
    setError(null)

    try {
      const newOrg = await apiClient.createOrganization({ name, description })

      // Refresh organizations list
      await fetchOrganizations()

      // Switch to the new organization
      setCurrentOrganization(newOrg)

      return newOrg
    } catch (err) {
      console.error("Failed to create organization:", err)
      setError("Failed to create organization")
      throw err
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
    currentRole,
    isLoading,
    isInitialized,
    error,
    switchOrganization,
    createOrganization,
    refreshOrganization,
    refreshOrganizations,
    isOwner,
    isAdmin,
    canManageMembers,
    canManageTeams,
    canManageEmailTemplates,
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
