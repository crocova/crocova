"use client"

import { OrganizationRole, type OrganizationInvitationWithDetailsDto } from "@crocova/types"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { MailIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Select } from "../atoms/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { ConfirmationModal } from "../molecules/confirmation-modal"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

const roleOptions = [
  { value: OrganizationRole.ADMIN, label: "ADMIN" },
  { value: OrganizationRole.MEMBER, label: "MEMBER" },
  { value: OrganizationRole.VIEWER, label: "VIEWER" },
]

const statusTabs = [
  { value: "all", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "EXPIRED", label: "Expired" },
]

interface InvitationsTemplateProps {
  // Data
  invitations: OrganizationInvitationWithDetailsDto[]
  filteredInvitations: OrganizationInvitationWithDetailsDto[]
  pendingCount: number
  expiringCount: number

  // State
  isLoading: boolean
  statusFilter: string
  canManageMembers: boolean

  // Invite modal state
  showInviteModal: boolean
  inviteEmail: string
  inviteRole: OrganizationRole
  inviteMessage: string
  isSending: boolean
  error: string | null

  // Revoke modal state
  showRevokeModal: boolean
  revokingInvitation: OrganizationInvitationWithDetailsDto | null
  isRevoking: boolean

  // Handlers
  onStatusFilterChange: (value: string) => void
  onOpenInviteModal: () => void
  onCloseInviteModal: () => void
  onInviteEmailChange: (value: string) => void
  onInviteRoleChange: (value: OrganizationRole) => void
  onInviteMessageChange: (value: string) => void
  onSendInvitation: (e: React.FormEvent) => void
  onResend: (invitationId: string) => void
  onOpenRevokeModal: (invitation: OrganizationInvitationWithDetailsDto) => void
  onCloseRevokeModal: () => void
  onRevoke: () => void
}

export function InvitationsTemplate({
  invitations: _invitations,
  filteredInvitations,
  pendingCount,
  expiringCount,
  isLoading,
  statusFilter,
  canManageMembers,
  showInviteModal,
  inviteEmail,
  inviteRole,
  inviteMessage,
  isSending,
  error,
  showRevokeModal,
  revokingInvitation,
  isRevoking,
  onStatusFilterChange,
  onOpenInviteModal,
  onCloseInviteModal,
  onInviteEmailChange,
  onInviteRoleChange,
  onInviteMessageChange,
  onSendInvitation,
  onResend,
  onOpenRevokeModal,
  onCloseRevokeModal,
  onRevoke,
}: InvitationsTemplateProps) {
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
        <LoadingSkeleton variant="card" count={1} />
      </div>
    )
  }

  const subtitle = `${pendingCount} pending invitation${pendingCount !== 1 ? "s" : ""}${expiringCount > 0 ? ` (${expiringCount} expiring soon)` : ""}`

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title="Invitations"
        subtitle={subtitle}
        actions={
          canManageMembers && (
            <Button onClick={onOpenInviteModal}>
              <PlusIcon size="sm" className="mr-2" />
              Send Invitation
            </Button>
          )
        }
      />

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2">
        {statusTabs.map((tab) => (
          <Button
            key={tab.value}
            variant={statusFilter === tab.value ? "default" : "outline"}
            size="sm"
            onClick={() => onStatusFilterChange(tab.value)}
            className={statusFilter === tab.value ? "" : "bg-white text-gray-600 hover:bg-gray-50"}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Invitations Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Sent By</TableHead>
                {canManageMembers && <TableHead align="right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvitations.map((invitation) => {
                const isExpiringSoon =
                  invitation.status === "PENDING" &&
                  new Date(invitation.expiresAt) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)

                return (
                  <TableRow
                    key={invitation.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <TableCell>
                      <p className="font-medium text-gray-900">{invitation.email}</p>
                      <p className="text-xs text-gray-500">
                        Sent {formatDate(invitation.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={invitation.role as "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"}>
                        {invitation.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invitation.status as "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED"
                        }
                      >
                        {invitation.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p
                        className={`text-sm ${isExpiringSoon ? "font-medium text-amber-600" : "text-gray-500"}`}
                      >
                        {formatDate(invitation.expiresAt)}
                      </p>
                      {isExpiringSoon && <p className="text-xs text-amber-600">Expiring soon</p>}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {invitation.inviter?.name || invitation.inviter?.email || "Unknown"}
                    </TableCell>
                    {canManageMembers && (
                      <TableCell align="right">
                        <div className="flex items-center justify-end gap-2">
                          {invitation.status === "PENDING" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onResend(invitation.id)}
                              >
                                Resend
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50"
                                onClick={() => onOpenRevokeModal(invitation)}
                              >
                                Revoke
                              </Button>
                            </>
                          )}
                          {invitation.status === "EXPIRED" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onResend(invitation.id)}
                            >
                              Resend
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {filteredInvitations.length === 0 && (
          <EmptyState
            icon={<MailIcon size="lg" />}
            title="No invitations found"
            action={
              canManageMembers
                ? { label: "Send your first invitation", onClick: onOpenInviteModal }
                : undefined
            }
          />
        )}
      </CardContainer>

      {/* Invite Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={onCloseInviteModal}
        title="Send Invitation"
        size="md"
      >
        <Form onSubmit={onSendInvitation} spacing="md">
          <FormField label="Email Address" required>
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => onInviteEmailChange(e.target.value)}
              placeholder="colleague@example.com"
              required
            />
          </FormField>
          <FormField label="Role" required>
            <Select
              options={roleOptions}
              value={inviteRole}
              onChange={(e) => onInviteRoleChange(e.target.value as OrganizationRole)}
            />
          </FormField>
          <FormField label="Message (optional)">
            <Textarea
              value={inviteMessage}
              onChange={(e) => onInviteMessageChange(e.target.value)}
              placeholder="Add a personal message to the invitation..."
              className="min-h-[80px]"
            />
          </FormField>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCloseInviteModal}
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSending || !inviteEmail.trim()}>
              {isSending ? "Sending..." : "Send Invitation"}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Revoke Confirmation Modal */}
      <ConfirmationModal
        isOpen={showRevokeModal}
        onClose={onCloseRevokeModal}
        onConfirm={onRevoke}
        title="Revoke Invitation"
        message={`Are you sure you want to revoke the invitation for ${revokingInvitation?.email}? They will no longer be able to join the organization with this invitation.`}
        confirmLabel="Revoke Invitation"
        cancelLabel="Cancel"
        variant="danger"
        isLoading={isRevoking}
      />
    </div>
  )
}
