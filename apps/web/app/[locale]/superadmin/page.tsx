"use client"

import { useEffect, useState } from "react"

import type {
  AdminOrganizationDto,
  AdminStatsDto,
  CountryDto,
  CreateOrganizationWithOwnerDto,
} from "@crocova/types"

import { SuperadminTemplate } from "@/components/ui-v3/templates/superadmin-template"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

export default function SuperadminPage() {
  const notify = useNotification()
  const t = useTranslations()

  const [stats, setStats] = useState<AdminStatsDto | null>(null)
  const [organizations, setOrganizations] = useState<AdminOrganizationDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Create form state
  const [orgName, setOrgName] = useState("")
  const [ownerEmail, setOwnerEmail] = useState("")
  const [ownerName, setOwnerName] = useState("")
  const [countryId, setCountryId] = useState<string | null>(null)
  const [defaultLocale, setDefaultLocale] = useState<string>("en")
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Countries data
  const [countries, setCountries] = useState<CountryDto[]>([])
  const [isLoadingCountries, setIsLoadingCountries] = useState(false)

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const [statsData, orgsData] = await Promise.all([
        apiClient.getAdminStats(),
        apiClient.getAdminOrganizations(),
      ])
      setStats(statsData)
      setOrganizations(orgsData)
    } catch (err) {
      console.error("Failed to fetch superadmin data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Fetch countries on mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setIsLoadingCountries(true)
        const data = await apiClient.getCountries()
        setCountries(data)
      } catch (err) {
        console.error("Failed to fetch countries:", err)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoadingCountries(false)
      }
    }
    fetchCountries()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [])

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgName.trim() || !ownerEmail.trim() || !countryId || !defaultLocale) return

    setIsCreating(true)
    setError(null)
    setSuccess(null)

    try {
      const data: CreateOrganizationWithOwnerDto = {
        organizationName: orgName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerName: ownerName.trim() || undefined,
        countryId,
        defaultLocale,
      }
      await apiClient.createOrganizationWithOwner(data)
      setOrgName("")
      setOwnerEmail("")
      setOwnerName("")
      setCountryId(null)
      setDefaultLocale("en")
      setShowCreateModal(false)
      setSuccess("Organization created successfully")
      await fetchData()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to create organization")
    } finally {
      setIsCreating(false)
    }
  }

  const handleCloseModal = () => {
    setShowCreateModal(false)
    setError(null)
  }

  return (
    <SuperadminTemplate
      stats={stats}
      organizations={organizations}
      isLoading={isLoading}
      showCreateModal={showCreateModal}
      orgName={orgName}
      ownerEmail={ownerEmail}
      ownerName={ownerName}
      countryId={countryId}
      defaultLocale={defaultLocale}
      countries={countries}
      isLoadingCountries={isLoadingCountries}
      isCreating={isCreating}
      error={error}
      success={success}
      onOpenCreateModal={() => setShowCreateModal(true)}
      onCloseCreateModal={handleCloseModal}
      onOrgNameChange={setOrgName}
      onOwnerEmailChange={setOwnerEmail}
      onOwnerNameChange={setOwnerName}
      onCountryIdChange={setCountryId}
      onDefaultLocaleChange={setDefaultLocale}
      onCreateOrganization={handleCreateOrganization}
    />
  )
}
