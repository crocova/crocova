"use client"

import { useEffect, useState } from "react"

import type { OrganizationInvitationWithDetailsDto } from "@crocova/types"

import { InvitationsTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { RoleSelectOption } from "@/types/role"
import type { TimezoneDto } from "@/types/timezone"

export function InvitationsClient() {
  const { currentOrganization, canManageMembers } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  const [invitations, setInvitations] = useState<OrganizationInvitationWithDetailsDto[]>([])
  const [availableRoles, setAvailableRoles] = useState<RoleSelectOption[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // New invitation form state
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRoleId, setInviteRoleId] = useState<string | null>(null)
  const [inviteMessage, setInviteMessage] = useState("")
  const [inviteTimezoneId, setInviteTimezoneId] = useState<string | null>(null)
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
      const [invitationsData, rolesData] = await Promise.all([
        apiClient.getOrganizationInvitations(currentOrganization.id),
        apiClient.getSelectableRoles(currentOrganization.id),
      ])
      setInvitations(invitationsData)
      setAvailableRoles(rolesData)

      // Set default role to "Recruiter" if available, otherwise first role
      if (rolesData.length > 0 && !inviteRoleId) {
        const recruiterRole = rolesData.find((r) => r.name.toLowerCase() === "recruiter")
        setInviteRoleId(recruiterRole?.id || rolesData[0].id)
      }
    } catch (err) {
      console.error("Failed to fetch invitations:", err)
      notify.error(t("notifications.fetchFailed"))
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
    if (!currentOrganization || !inviteEmail.trim() || !inviteTimezoneId || !inviteRoleId) return

    setIsSending(true)
    setError(null)

    try {
      await apiClient.createOrganizationInvitation(currentOrganization.id, {
        email: inviteEmail.trim(),
        customRoleId: inviteRoleId,
        message: inviteMessage.trim() || undefined,
        timezoneId: inviteTimezoneId,
      })
      setInviteEmail("")
      setInviteMessage("")
      setInviteTimezoneId(null)
      setShowInviteModal(false)
      await fetchInvitations()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to send invitation")
    } finally {
      setIsSending(false)
    }
  }

  const handleTimezoneChange = (timezoneId: string, _timezone: TimezoneDto) => {
    setInviteTimezoneId(timezoneId)
  }

  const handleResend = async (invitationId: string) => {
    if (!currentOrganization) return

    try {
      await apiClient.resendOrganizationInvitation(currentOrganization.id, invitationId)
      await fetchInvitations()
    } catch (err) {
      console.error("Failed to resend invitation:", err)
      notify.error(t("notifications.apiError"))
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
      notify.error(t("notifications.apiError"))
    } finally {
      setIsRevoking(false)
    }
  }

  const handleCloseInviteModal = () => {
    setShowInviteModal(false)
    setError(null)
    setInviteTimezoneId(null)
  }

  const handleCloseRevokeModal = () => {
    setShowRevokeModal(false)
    setRevokingInvitation(null)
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
    <InvitationsTemplate
      invitations={invitations}
      filteredInvitations={filteredInvitations}
      pendingCount={pendingCount}
      expiringCount={expiringCount}
      availableRoles={availableRoles}
      isLoading={isLoading}
      statusFilter={statusFilter}
      canManageMembers={canManageMembers}
      showInviteModal={showInviteModal}
      inviteEmail={inviteEmail}
      inviteRoleId={inviteRoleId}
      inviteMessage={inviteMessage}
      inviteTimezoneId={inviteTimezoneId}
      isSending={isSending}
      error={error}
      showRevokeModal={showRevokeModal}
      revokingInvitation={revokingInvitation}
      isRevoking={isRevoking}
      onStatusFilterChange={setStatusFilter}
      onOpenInviteModal={() => setShowInviteModal(true)}
      onCloseInviteModal={handleCloseInviteModal}
      onInviteEmailChange={setInviteEmail}
      onInviteRoleIdChange={setInviteRoleId}
      onInviteMessageChange={setInviteMessage}
      onInviteTimezoneChange={handleTimezoneChange}
      onSendInvitation={handleSendInvitation}
      onResend={handleResend}
      onOpenRevokeModal={openRevokeModal}
      onCloseRevokeModal={handleCloseRevokeModal}
      onRevoke={handleRevoke}
    />
  )
}
