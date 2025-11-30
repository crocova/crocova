"use client"

import { useEffect, useState } from "react"

import type {
  AdminOrganizationDto,
  AdminStatsDto,
  CreateOrganizationWithOwnerDto,
} from "@crocova/types"

import { Badge } from "@/components/ui-v3/atoms/badge"
import { Button } from "@/components/ui-v3/atoms/button"
import { CheckIcon, PlusIcon, UsersIcon } from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { FormField } from "@/components/ui-v3/molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "@/components/ui-v3/molecules/loading-skeleton"
import { Modal, ModalFooter } from "@/components/ui-v3/molecules/modal"
import { PageHeader } from "@/components/ui-v3/molecules/page-header"
import { apiClient } from "@/lib/api/client"

// Building icon for organizations
function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
      />
    </svg>
  )
}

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

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
        <LoadingSkeleton variant="card" count={1} />
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title="Platform Admin"
        subtitle="Manage organizations and users across the platform"
        actions={
          <Button onClick={() => setShowCreateModal(true)}>
            <PlusIcon size="sm" className="mr-2" />
            Create Organization
          </Button>
        }
      />

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 rounded-lg bg-green-50 p-4 text-sm text-green-600">{success}</div>
      )}
      {error && <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>}

      {/* Stats Cards */}
      <div className="mb-8 grid gap-6 md:grid-cols-3">
        <CardContainer padding="md" shadow="sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
              <BuildingIcon className="h-6 w-6 text-[#a800b7]" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Organizations</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalOrganizations || 0}</p>
            </div>
          </div>
        </CardContainer>

        <CardContainer padding="md" shadow="sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <UsersIcon size="md" className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
            </div>
          </div>
        </CardContainer>

        <CardContainer padding="md" shadow="sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
              <CheckIcon size="md" className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalActiveUsers || 0}</p>
            </div>
          </div>
        </CardContainer>
      </div>

      {/* Organizations Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="mb-4 px-4 pt-4">
          <h2 className="text-lg font-semibold text-gray-900">Organizations</h2>
          <p className="text-sm text-gray-500">All organizations on the platform</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  Organization
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Owner</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Members</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Plan</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Created</th>
              </tr>
            </thead>
            <tbody>
              {organizations.map((org) => (
                <tr key={org.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-sm font-bold text-[#a800b7]">
                        {org.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{org.name}</p>
                        <p className="text-xs text-gray-500">{org.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm text-gray-900">{org.owner?.name || "No name"}</p>
                    <p className="text-xs text-gray-500">{org.owner?.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm text-gray-900">{org.memberCount}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant="neutral">{org.plan?.toLowerCase() || "free"}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant={org.status === "ACTIVE" ? "ACTIVE" : "neutral"}>
                      {org.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">{formatDate(org.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {organizations.length === 0 && (
          <div className="py-12 text-center">
            <BuildingIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-gray-500">No organizations yet</p>
            <Button className="mt-4" onClick={() => setShowCreateModal(true)}>
              Create your first organization
            </Button>
          </div>
        )}
      </CardContainer>

      {/* Create Organization Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={handleCloseModal}
        title="Create Organization"
        size="md"
      >
        <form onSubmit={handleCreateOrganization}>
          <div className="space-y-4">
            <FormField label="Organization Name" required>
              <Input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Acme Corporation"
                required
              />
            </FormField>
            <FormField label="Owner Email" required>
              <Input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="owner@example.com"
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                The owner will be created if they don&apos;t exist
              </p>
            </FormField>
            <FormField label="Owner Name (optional)">
              <Input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="John Doe"
              />
            </FormField>
          </div>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCloseModal}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating || !orgName.trim() || !ownerEmail.trim()}>
              {isCreating ? "Creating..." : "Create Organization"}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  )
}
