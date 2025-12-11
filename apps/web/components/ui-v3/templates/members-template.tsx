"use client"

import { OrganizationRole, type OrganizationMemberWithUserDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { PlusIcon, UsersIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

interface MembersTemplateProps {
  // Data
  readonly members: OrganizationMemberWithUserDto[]
  readonly filteredMembers: OrganizationMemberWithUserDto[]
  readonly currentUserId: string | undefined

  // State
  readonly isLoading: boolean
  readonly searchQuery: string
  readonly roleFilter: string
  readonly canManageMembers: boolean
  readonly isOwner: boolean

  // Edit modal state
  readonly editingMember: OrganizationMemberWithUserDto | null
  readonly newRole: OrganizationRole
  readonly isUpdating: boolean

  // Handlers
  readonly onSearchChange: (value: string) => void
  readonly onRoleFilterChange: (value: string) => void
  readonly onInviteClick: () => void
  readonly onEditMember: (member: OrganizationMemberWithUserDto) => void
  readonly onCloseEditModal: () => void
  readonly onNewRoleChange: (role: OrganizationRole) => void
  readonly onUpdateRole: () => void
  readonly onRemoveMember: (userId: string) => void
}

export function MembersTemplate({
  members: _members,
  filteredMembers,
  currentUserId,
  isLoading,
  searchQuery,
  roleFilter,
  canManageMembers,
  isOwner,
  editingMember,
  newRole,
  isUpdating,
  onSearchChange,
  onRoleFilterChange,
  onInviteClick,
  onEditMember,
  onCloseEditModal,
  onNewRoleChange,
  onUpdateRole,
  onRemoveMember,
}: MembersTemplateProps) {
  const t = useTranslations()

  const roleOptions = [
    { value: OrganizationRole.ADMIN, label: t("roles.admin") },
    { value: OrganizationRole.MEMBER, label: t("roles.member") },
    { value: OrganizationRole.VIEWER, label: t("roles.viewer") },
  ]

  const roleFilterOptions = [
    { value: "all", label: t("roles.allRoles") },
    { value: "OWNER", label: t("roles.owner") },
    { value: "ADMIN", label: t("roles.admin") },
    { value: "MEMBER", label: t("roles.member") },
    { value: "VIEWER", label: t("roles.viewer") },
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
        <LoadingSkeleton variant="table" count={5} />
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("members.title")}
        subtitle={t("members.subtitle")}
        actions={
          canManageMembers && (
            <Button onClick={onInviteClick}>
              <PlusIcon size="sm" className="mr-2" />
              {t("members.invite")}
            </Button>
          )
        }
      />

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="min-w-[200px] flex-1">
          <Input
            type="text"
            placeholder={t("members.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <Dropdown
          options={roleFilterOptions}
          value={roleFilter}
          onChange={onRoleFilterChange}
          size="md"
          className="w-auto"
        />
      </div>

      {/* Members Table */}
      <CardContainer padding="sm" shadow="sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead>{t("members.member")}</TableHead>
                <TableHead>{t("members.role")}</TableHead>
                <TableHead>{t("members.status")}</TableHead>
                <TableHead>{t("members.joined")}</TableHead>
                {canManageMembers && <TableHead align="right">{t("members.actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => (
                <TableRow key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={member.user?.image}
                        fallback={member.user?.name?.[0] || member.user?.email?.[0] || "?"}
                        size="sm"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {member.user?.name || "Unknown"}
                          {member.userId === currentUserId && (
                            <span className="ml-2 text-xs text-gray-500">{t("members.you")}</span>
                          )}
                        </p>
                        <p className="text-sm text-gray-500">{member.user?.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.role as "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"}>
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.status as "ACTIVE" | "SUSPENDED"}>{member.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {formatDate(member.joinedAt)}
                  </TableCell>
                  {canManageMembers && (
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-2">
                        {member.role !== "OWNER" && member.userId !== currentUserId && isOwner && (
                          <Button variant="ghost" size="sm" onClick={() => onEditMember(member)}>
                            {t("common.edit")}
                          </Button>
                        )}
                        {member.role !== "OWNER" && member.userId !== currentUserId && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => onRemoveMember(member.userId)}
                          >
                            {t("common.remove")}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredMembers.length === 0 && (
          <EmptyState icon={<UsersIcon size="lg" />} title={t("members.noMembers")} />
        )}
      </CardContainer>

      {/* Edit Member Modal */}
      <Modal
        isOpen={!!editingMember}
        onClose={onCloseEditModal}
        title={t("members.editRole")}
        size="md"
      >
        {editingMember && (
          <>
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <Avatar
                  src={editingMember.user?.image}
                  fallback={editingMember.user?.name?.[0] || "?"}
                  size="md"
                />
                <div>
                  <p className="font-medium text-gray-900">{editingMember.user?.name}</p>
                  <p className="text-sm text-gray-500">{editingMember.user?.email}</p>
                </div>
              </div>
            </div>

            <FormField label={t("members.role")}>
              <Dropdown
                options={roleOptions}
                value={newRole}
                onChange={(value) => onNewRoleChange(value as OrganizationRole)}
                size="md"
              />
            </FormField>

            <ModalFooter>
              <Button variant="outline" onClick={onCloseEditModal} disabled={isUpdating}>
                {t("common.cancel")}
              </Button>
              <Button onClick={onUpdateRole} disabled={isUpdating}>
                {isUpdating ? t("common.saving") : t("common.saveChanges")}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </div>
  )
}
