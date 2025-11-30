"use client"

import { useEffect, useState } from "react"

import type {
  AdminOrganizationDto,
  AdminStatsDto,
  CreateOrganizationWithOwnerDto,
} from "@crocova/types"

import { AdminTemplate } from "@/components/ui-v3/templates/admin-template"
import { apiClient } from "@/lib/api/client"

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStatsDto | null>(null)
  const [organizations, setOrganizations] = useState<AdminOrganizationDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Create form state
  const [orgName, setOrgName] = useState("")
  const [ownerEmail, setOwnerEmail] = useState("")
  const [ownerName, setOwnerName] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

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
      console.error("Failed to fetch admin data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgName.trim() || !ownerEmail.trim()) return

    setIsCreating(true)
    setError(null)
    setSuccess(null)

    try {
      const data: CreateOrganizationWithOwnerDto = {
        organizationName: orgName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerName: ownerName.trim() || undefined,
      }
      await apiClient.createOrganizationWithOwner(data)
      setOrgName("")
      setOwnerEmail("")
      setOwnerName("")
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
    <AdminTemplate
      stats={stats}
      organizations={organizations}
      isLoading={isLoading}
      showCreateModal={showCreateModal}
      orgName={orgName}
      ownerEmail={ownerEmail}
      ownerName={ownerName}
      isCreating={isCreating}
      error={error}
      success={success}
      onOpenCreateModal={() => setShowCreateModal(true)}
      onCloseCreateModal={handleCloseModal}
      onOrgNameChange={setOrgName}
      onOwnerEmailChange={setOwnerEmail}
      onOwnerNameChange={setOwnerName}
      onCreateOrganization={handleCreateOrganization}
    />
  )
}
