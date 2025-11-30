"use client"

import { useEffect, useState } from "react"

import { OrganizationRole, type OrganizationInvitationWithDetailsDto } from "@crocova/types"

import { Button } from "@/components/ui-v3/atoms/button"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"

const statusColors = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-green-100 text-green-700",
  EXPIRED: "bg-gray-100 text-gray-500",
  REVOKED: "bg-red-100 text-red-700",
}

const roleColors = {
  OWNER: "bg-purple-100 text-[#a800b7]",
  ADMIN: "bg-blue-100 text-blue-700",
  MEMBER: "bg-gray-100 text-gray-700",
  VIEWER: "bg-amber-100 text-amber-700",
}

const roleOptions: OrganizationRole[] = [
  OrganizationRole.ADMIN,
  OrganizationRole.MEMBER,
  OrganizationRole.VIEWER,
]

export default function InvitationsPage() {
  const { currentOrganization, canManageMembers } = useOrganization()

  const [invitations, setInvitations] = useState<OrganizationInvitationWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // New invitation form state
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<OrganizationRole>(OrganizationRole.MEMBER)
  const [inviteMessage, setInviteMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Revoke modal state
  const [showRevokeModal, setShowRevokeModal] = useState(false)
  const [revokingInvitation, setRevokingInvitation] =
    useState<OrganizationInvitationWithDetailsDto | null>(null)
  const [isRevoking, setIsRevoking] = useState(false)

  const fetchInvitations = async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const data = await apiClient.getOrganizationInvitations(currentOrganization.id)
      setInvitations(data)
    } catch (err) {
      console.error("Failed to fetch invitations:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchInvitations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganization])

  const handleSendInvitation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentOrganization || !inviteEmail.trim()) return

    setIsSending(true)
    setError(null)

    try {
      await apiClient.createOrganizationInvitation(currentOrganization.id, {
        email: inviteEmail.trim(),
        role: inviteRole,
        message: inviteMessage.trim() || undefined,
      })
      setInviteEmail("")
      setInviteRole(OrganizationRole.MEMBER)
      setInviteMessage("")
      setShowInviteModal(false)
      await fetchInvitations()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to send invitation")
    } finally {
      setIsSending(false)
    }
  }

  const handleResend = async (invitationId: string) => {
    if (!currentOrganization) return

    try {
      await apiClient.resendOrganizationInvitation(currentOrganization.id, invitationId)
      await fetchInvitations()
    } catch (err) {
      console.error("Failed to resend invitation:", err)
    }
  }

  const openRevokeModal = (invitation: OrganizationInvitationWithDetailsDto) => {
    setRevokingInvitation(invitation)
    setShowRevokeModal(true)
  }

  const handleRevoke = async () => {
    if (!currentOrganization || !revokingInvitation) return

    setIsRevoking(true)
    try {
      await apiClient.revokeOrganizationInvitation(currentOrganization.id, revokingInvitation.id)
      await fetchInvitations()
      setShowRevokeModal(false)
      setRevokingInvitation(null)
    } catch (err) {
      console.error("Failed to revoke invitation:", err)
    } finally {
      setIsRevoking(false)
    }
  }

  const filteredInvitations = invitations.filter((invitation) => {
    return statusFilter === "all" || invitation.status === statusFilter
  })

  const pendingCount = invitations.filter((inv) => inv.status === "PENDING").length
  const expiringCount = invitations.filter(
    (inv) =>
      inv.status === "PENDING" &&
      new Date(inv.expiresAt) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
  ).length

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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="h-8 w-40 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-4 w-48 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-gray-200" />
      </div>
    )
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">No Organization</h2>
          <p className="text-gray-600">Create an organization to send invitations</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-primary text-3xl font-bold text-gray-900">Invitations</h1>
          <p className="mt-1 text-gray-600">
            {pendingCount} pending invitation{pendingCount !== 1 ? "s" : ""}
            {expiringCount > 0 && (
              <span className="ml-2 text-amber-600">({expiringCount} expiring soon)</span>
            )}
          </p>
        </div>
        {canManageMembers && (
          <Button onClick={() => setShowInviteModal(true)}>
            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Send Invitation
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2">
        {[
          { value: "all", label: "All" },
          { value: "PENDING", label: "Pending" },
          { value: "ACCEPTED", label: "Accepted" },
          { value: "EXPIRED", label: "Expired" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              statusFilter === tab.value
                ? "bg-[#a800b7] text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Invitations Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Role</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Expires</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Sent By</th>
                {canManageMembers && (
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredInvitations.map((invitation) => {
                const isExpiringSoon =
                  invitation.status === "PENDING" &&
                  new Date(invitation.expiresAt) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)

                return (
                  <tr key={invitation.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900">{invitation.email}</p>
                      <p className="text-xs text-gray-500">
                        Sent {formatDate(invitation.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          roleColors[invitation.role as keyof typeof roleColors]
                        }`}
                      >
                        {invitation.role}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          statusColors[invitation.status as keyof typeof statusColors]
                        }`}
                      >
                        {invitation.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p
                        className={`text-sm ${isExpiringSoon ? "font-medium text-amber-600" : "text-gray-500"}`}
                      >
                        {formatDate(invitation.expiresAt)}
                      </p>
                      {isExpiringSoon && <p className="text-xs text-amber-600">Expiring soon</p>}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500">
                      {invitation.inviter?.name || invitation.inviter?.email || "Unknown"}
                    </td>
                    {canManageMembers && (
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {invitation.status === "PENDING" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleResend(invitation.id)}
                              >
                                Resend
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50"
                                onClick={() => openRevokeModal(invitation)}
                              >
                                Revoke
                              </Button>
                            </>
                          )}
                          {invitation.status === "EXPIRED" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleResend(invitation.id)}
                            >
                              Resend
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredInvitations.length === 0 && (
          <div className="py-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <p className="mt-4 text-gray-500">No invitations found</p>
            {canManageMembers && (
              <Button className="mt-4" onClick={() => setShowInviteModal(true)}>
                Send your first invitation
              </Button>
            )}
          </div>
        )}
      </CardContainer>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <CardContainer padding="lg" shadow="xl" className="w-full max-w-md">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Send Invitation</h2>
              <button
                onClick={() => {
                  setShowInviteModal(false)
                  setError(null)
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSendInvitation}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as OrganizationRole)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Message (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    placeholder="Add a personal message to the invitation..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#a800b7] focus:ring-1 focus:ring-[#a800b7] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowInviteModal(false)
                    setError(null)
                  }}
                  disabled={isSending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSending || !inviteEmail.trim()}>
                  {isSending ? "Sending..." : "Send Invitation"}
                </Button>
              </div>
            </form>
          </CardContainer>
        </div>
      )}

      {/* Revoke Confirmation Modal */}
      {showRevokeModal && revokingInvitation && (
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
              <h3 className="mt-4 text-lg font-semibold text-gray-900">Revoke Invitation</h3>
              <p className="mt-2 text-sm text-gray-500">
                Are you sure you want to revoke the invitation for{" "}
                <span className="font-medium text-gray-900">{revokingInvitation.email}</span>? They
                will no longer be able to join the organization with this invitation.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowRevokeModal(false)
                  setRevokingInvitation(null)
                }}
                disabled={isRevoking}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 active:bg-red-800"
                onClick={handleRevoke}
                disabled={isRevoking}
              >
                {isRevoking ? "Revoking..." : "Revoke Invitation"}
              </Button>
            </div>
          </CardContainer>
        </div>
      )}
    </div>
  )
}
