"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { Button } from "@/components/ui-v3/atoms/button"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"

export default function SettingsPage() {
  const router = useRouter()
  const params = useParams()
  const locale = (params?.locale as string) || "en"
  const { currentOrganization, isOwner, isAdmin, refreshOrganization, refreshOrganizations } =
    useOrganization()

  const [orgName, setOrgName] = useState("")
  const [orgDescription, setOrgDescription] = useState("")
  const [orgWebsite, setOrgWebsite] = useState("")
  const [orgBillingEmail, setOrgBillingEmail] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Initialize form with current organization data
  useEffect(() => {
    if (currentOrganization) {
      setOrgName(currentOrganization.name || "")
      setOrgDescription(currentOrganization.description || "")
      setOrgWebsite(currentOrganization.website || "")
      setOrgBillingEmail(currentOrganization.billingEmail || "")
    }
  }, [currentOrganization])

  const handleSave = async () => {
    if (!currentOrganization) return

    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      await apiClient.updateOrganization(currentOrganization.id, {
        name: orgName.trim(),
        description: orgDescription.trim() || undefined,
        website: orgWebsite.trim() || undefined,
        billingEmail: orgBillingEmail.trim() || undefined,
      })
      await refreshOrganization()
      await refreshOrganizations()
      setSuccess("Settings saved successfully")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!currentOrganization || deleteConfirmText !== currentOrganization.name) return

    setIsDeleting(true)
    setError(null)

    try {
      await apiClient.deleteOrganization(currentOrganization.id)
      await refreshOrganizations()
      router.push(`/${locale}/dashboard`)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to delete organization")
      setIsDeleting(false)
    }
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">No Organization</h2>
          <p className="text-gray-600">Create an organization to manage settings</p>
        </div>
      </div>
    )
  }

  const canEdit = isOwner || isAdmin

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-primary text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-gray-600">Manage your organization settings</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Success/Error Messages */}
        {success && (
          <div className="rounded-lg bg-green-50 p-4 text-sm text-green-600">{success}</div>
        )}
        {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>}

        {/* General Settings */}
        <CardContainer padding="md" shadow="sm">
          <h2 className="text-lg font-semibold text-gray-900">General</h2>
          <p className="mt-1 text-sm text-gray-500">Basic organization information</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Organization Name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                disabled={!canEdit}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
              <textarea
                rows={3}
                value={orgDescription}
                onChange={(e) => setOrgDescription(e.target.value)}
                placeholder="What does your organization do?"
                disabled={!canEdit}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Website</label>
              <input
                type="url"
                value={orgWebsite}
                onChange={(e) => setOrgWebsite(e.target.value)}
                placeholder="https://example.com"
                disabled={!canEdit}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Billing Email</label>
              <input
                type="email"
                value={orgBillingEmail}
                onChange={(e) => setOrgBillingEmail(e.target.value)}
                placeholder="billing@example.com"
                disabled={!canEdit}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
              />
            </div>
          </div>

          {canEdit && (
            <div className="mt-6 flex justify-end">
              <Button onClick={handleSave} disabled={isSaving || !orgName.trim()}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}
        </CardContainer>

        {/* Organization Logo */}
        <CardContainer padding="md" shadow="sm">
          <h2 className="text-lg font-semibold text-gray-900">Organization Logo</h2>
          <p className="mt-1 text-sm text-gray-500">Upload your organization&apos;s logo</p>

          <div className="mt-6 flex items-center gap-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-purple-100 text-2xl font-bold text-[#a800b7]">
              {currentOrganization.name.charAt(0).toUpperCase()}
            </div>
            {canEdit && (
              <div>
                <Button variant="outline" size="sm" disabled>
                  <svg
                    className="mr-2 h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Upload Logo
                </Button>
                <p className="mt-2 text-xs text-gray-500">Coming soon</p>
              </div>
            )}
          </div>
        </CardContainer>

        {/* Billing */}
        <CardContainer padding="md" shadow="sm">
          <h2 className="text-lg font-semibold text-gray-900">Billing</h2>
          <p className="mt-1 text-sm text-gray-500">Manage your subscription and billing</p>

          <div className="mt-6 flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div>
              <p className="font-medium text-gray-900">Current Plan</p>
              <p className="text-sm text-gray-500 capitalize">
                {currentOrganization.plan?.toLowerCase() || "Free"} Plan
              </p>
            </div>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 capitalize">
              {currentOrganization.status?.toLowerCase() || "Active"}
            </span>
          </div>

          {isOwner && (
            <div className="mt-4">
              <Button variant="outline" disabled>
                Upgrade Plan (Coming Soon)
              </Button>
            </div>
          )}
        </CardContainer>

        {/* Danger Zone - Only for owners */}
        {isOwner && (
          <CardContainer padding="md" shadow="sm" className="border-red-200">
            <h2 className="text-lg font-semibold text-red-600">Danger Zone</h2>
            <p className="mt-1 text-sm text-gray-500">Irreversible and destructive actions</p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4">
                <div>
                  <p className="font-medium text-red-600">Delete Organization</p>
                  <p className="text-sm text-red-500">
                    Permanently delete this organization and all its data
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-600 hover:bg-red-100"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </CardContainer>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <CardContainer padding="lg" shadow="xl" className="w-full max-w-md">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <svg
                  className="h-6 w-6 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">Delete Organization</h3>
              <p className="mt-2 text-sm text-gray-500">
                Are you sure you want to delete this organization? This action cannot be undone. All
                teams, members, and data will be permanently deleted.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Type &quot;{currentOrganization.name}&quot; to confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder={currentOrganization.name}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDeleteConfirm(false)
                  setDeleteConfirmText("")
                }}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 active:bg-red-800"
                onClick={handleDelete}
                disabled={isDeleting || deleteConfirmText !== currentOrganization.name}
              >
                {isDeleting ? "Deleting..." : "Delete Organization"}
              </Button>
            </div>
          </CardContainer>
        </div>
      )}
    </div>
  )
}
