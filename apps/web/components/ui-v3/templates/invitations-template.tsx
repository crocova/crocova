"use client"

import type { OrganizationInvitationWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import type { RoleSelectOption } from "@/types/role"
import type { TimezoneDto } from "@/types/timezone"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { Form } from "../atoms/form"
import { MailIcon, PlusIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { ConfirmationModal } from "../molecules/confirmation-modal"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { TimezoneSelector } from "../molecules/timezone-selector"

interface InvitationsTemplateProps {
  // Data
  readonly invitations: OrganizationInvitationWithDetailsDto[]
  readonly filteredInvitations: OrganizationInvitationWithDetailsDto[]
  readonly pendingCount: number
  readonly expiringCount: number
  readonly availableRoles: RoleSelectOption[]

  // State
  readonly isLoading: boolean
  readonly statusFilter: string
  readonly canManageMembers: boolean

  // Invite modal state
  readonly showInviteModal: boolean
  readonly inviteEmail: string
  readonly inviteRoleId: string | null
  readonly inviteMessage: string
  readonly inviteTimezoneId: string | null
  readonly isSending: boolean
  readonly error: string | null

  // Revoke modal state
  readonly showRevokeModal: boolean
  readonly revokingInvitation: OrganizationInvitationWithDetailsDto | null
  readonly isRevoking: boolean

  // Handlers
  readonly onStatusFilterChange: (value: string) => void
  readonly onOpenInviteModal: () => void
  readonly onCloseInviteModal: () => void
  readonly onInviteEmailChange: (value: string) => void
  readonly onInviteRoleIdChange: (value: string | null) => void
  readonly onInviteMessageChange: (value: string) => void
  readonly onInviteTimezoneChange: (timezoneId: string, timezone: TimezoneDto) => void
  readonly onSendInvitation: (e: React.FormEvent) => void
  readonly onResend: (invitationId: string) => void
  readonly onOpenRevokeModal: (invitation: OrganizationInvitationWithDetailsDto) => void
  readonly onCloseRevokeModal: () => void
  readonly onRevoke: () => void
}

export function InvitationsTemplate({
  invitations: _invitations,
  filteredInvitations,
  pendingCount,
  expiringCount,
  availableRoles,
  isLoading,
  statusFilter,
  canManageMembers,
  showInviteModal,
  inviteEmail,
  inviteRoleId,
  inviteMessage,
  inviteTimezoneId,
  isSending,
  error,
  showRevokeModal,
  revokingInvitation,
  isRevoking,
  onStatusFilterChange,
  onOpenInviteModal,
  onCloseInviteModal,
  onInviteEmailChange,
  onInviteRoleIdChange,
  onInviteMessageChange,
  onInviteTimezoneChange,
  onSendInvitation,
  onResend,
  onOpenRevokeModal,
  onCloseRevokeModal,
  onRevoke,
}: InvitationsTemplateProps) {
  const t = useTranslations()

  // Build role options from available roles with descriptions
  const roleOptions = availableRoles.map((role) => ({
    value: role.id,
    label: role.name,
    description: role.description || undefined,
  }))

  const statusTabs = [
    { value: "all", label: t("common.all") },
    { value: "PENDING", label: t("status.pending") },
    { value: "ACCEPTED", label: t("status.accepted") },
    { value: "EXPIRED", label: t("status.expired") },
  ]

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
        title={t("invitations.title")}
        subtitle={subtitle}
        actions={
          canManageMembers && (
            <Button onClick={onOpenInviteModal}>
              <PlusIcon size="sm" className="mr-2" />
              {t("invitations.send")}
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
                <TableHead>{t("invitations.email")}</TableHead>
                <TableHead>{t("members.role")}</TableHead>
                <TableHead>{t("members.status")}</TableHead>
                <TableHead>{t("invitations.expires")}</TableHead>
                <TableHead>{t("invitations.sentBy")}</TableHead>
                {canManageMembers && <TableHead align="right">{t("members.actions")}</TableHead>}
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
                        {t("invitations.sentOn", { date: formatDate(invitation.createdAt) })}
                      </p>
                    </TableCell>
                    <TableCell>
                      {invitation.customRole ? (
                        <Badge
                          variant="custom"
                          customColor={invitation.customRole.color || undefined}
                        >
                          {invitation.customRole.name}
                        </Badge>
                      ) : (
                        <Badge variant={invitation.role as "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"}>
                          {invitation.role}
                        </Badge>
                      )}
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
                      {isExpiringSoon && (
                        <p className="text-xs text-amber-600">{t("invitations.expiringSoon")}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {invitation.inviter?.name || invitation.inviter?.email || t("common.unknown")}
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
                                {t("invitations.resend")}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50"
                                onClick={() => onOpenRevokeModal(invitation)}
                              >
                                {t("invitations.revoke")}
                              </Button>
                            </>
                          )}
                          {invitation.status === "EXPIRED" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onResend(invitation.id)}
                            >
                              {t("invitations.resend")}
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
            title={t("invitations.noInvitations")}
            action={
              canManageMembers
                ? { label: t("invitations.sendFirst"), onClick: onOpenInviteModal }
                : undefined
            }
          />
        )}
      </CardContainer>

      {/* Invite Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={onCloseInviteModal}
        title={t("invitations.send")}
        size="md"
      >
        <Form onSubmit={onSendInvitation} spacing="md">
          <FormField label={t("invitations.email")} required>
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => onInviteEmailChange(e.target.value)}
              placeholder={t("invitations.emailPlaceholder")}
              required
            />
          </FormField>
          <FormField label={t("members.role")} required>
            <Dropdown
              options={roleOptions}
              value={inviteRoleId || ""}
              onChange={(value) => onInviteRoleIdChange(value)}
              size="md"
              placeholder={t("invitations.selectRole")}
              fullWidth
            />
          </FormField>
          <FormField label={t("common.timezone")} required>
            <TimezoneSelector
              value={inviteTimezoneId}
              onChange={onInviteTimezoneChange}
              required
              size="md"
            />
          </FormField>
          <FormField label={t("invitations.message")}>
            <Textarea
              value={inviteMessage}
              onChange={(e) => onInviteMessageChange(e.target.value)}
              placeholder={t("invitations.messagePlaceholder")}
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
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSending || !inviteEmail.trim() || !inviteTimezoneId || !inviteRoleId}
            >
              {isSending ? t("common.saving") : t("invitations.send")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Revoke Confirmation Modal */}
      <ConfirmationModal
        isOpen={showRevokeModal}
        onClose={onCloseRevokeModal}
        onConfirm={onRevoke}
        title={t("invitations.revokeInvitation")}
        message={t("invitations.revokeMessage", { email: revokingInvitation?.email || "" })}
        confirmLabel={t("invitations.revokeConfirm")}
        cancelLabel={t("common.cancel")}
        variant="danger"
        isLoading={isRevoking}
      />
    </div>
  )
}
