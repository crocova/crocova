"use client"

import type { OrganizationMemberWithUserDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import type { EffectivePermission, RoleSelectOption } from "@/types/role"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { PlusIcon, SearchIcon, UsersIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { ConfirmationModal } from "../molecules/confirmation-modal"
import { EffectivePermissionsPanel } from "../molecules/effective-permissions-panel"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { MemberTable, type MemberSortColumn, type SortDirection } from "../molecules/member-table"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

interface MembersTemplateProps {
  // Data
  readonly members: OrganizationMemberWithUserDto[]
  readonly filteredMembers: OrganizationMemberWithUserDto[]
  readonly currentUserId: string | undefined
  readonly totalMembers?: number // Unfiltered count for "no results" detection

  // State
  readonly isLoading: boolean
  readonly searchQuery: string
  readonly roleFilter: string
  readonly roleFilterOptions: Array<{ value: string; label: string }>
  readonly canManageMembers: boolean
  readonly isOwner: boolean

  // Sorting
  readonly sortColumn?: MemberSortColumn | null
  readonly sortDirection?: SortDirection
  readonly onSort?: (column: MemberSortColumn) => void

  // Pagination
  readonly totalItems?: number
  readonly currentPage?: number
  readonly itemsPerPage?: number
  readonly onPageChange?: (page: number) => void
  readonly onItemsPerPageChange?: (itemsPerPage: number) => void

  // Edit modal state
  readonly editingMember: OrganizationMemberWithUserDto | null
  readonly newRoleId: string | null
  readonly availableRoles: RoleSelectOption[]
  readonly isUpdating: boolean

  // Handlers
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onRoleFilterChange: (value: string) => void
  readonly onInviteClick: () => void
  readonly onEditMember: (member: OrganizationMemberWithUserDto) => void
  readonly onCloseEditModal: () => void
  readonly onNewRoleIdChange: (roleId: string | null) => void
  readonly onUpdateRole: () => void
  readonly onRemoveMember: (userId: string) => void
  readonly onClearFilters?: () => void

  // Remove modal state
  readonly removingMember: OrganizationMemberWithUserDto | null
  readonly isRemoving: boolean
  readonly onConfirmRemoveMember: () => void
  readonly onCloseRemoveModal: () => void

  // Effective permissions
  readonly viewingPermissionsMember?: OrganizationMemberWithUserDto | null
  readonly effectivePermissions?: EffectivePermission[]
  readonly isLoadingPermissions?: boolean
  readonly onViewPermissions?: (member: OrganizationMemberWithUserDto) => void
  readonly onClosePermissionsModal?: () => void
}

export function MembersTemplate({
  members,
  filteredMembers,
  currentUserId,
  totalMembers,
  isLoading,
  searchQuery,
  roleFilter,
  roleFilterOptions,
  canManageMembers,
  isOwner,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  editingMember,
  newRoleId,
  availableRoles,
  isUpdating,
  onSearchChange,
  onSearch,
  onRoleFilterChange,
  onInviteClick,
  onEditMember,
  onCloseEditModal,
  onNewRoleIdChange,
  onUpdateRole,
  onRemoveMember,
  onClearFilters,
  removingMember,
  isRemoving,
  onConfirmRemoveMember,
  onCloseRemoveModal,
  viewingPermissionsMember,
  effectivePermissions,
  isLoadingPermissions,
  onViewPermissions,
  onClosePermissionsModal,
}: MembersTemplateProps) {
  const t = useTranslations()

  // Build role options for the edit modal dropdown
  const roleOptions = availableRoles.map((role) => ({
    value: role.id,
    label: role.name,
    description: role.description || undefined,
  }))

  // Use totalMembers for determining if we should show filters (data exists in DB)
  const hasAnyMembers = (totalMembers ?? members.length) > 0
  const hasActiveFilters = searchQuery !== "" || roleFilter !== "all"

  // Loading state - for subtle loading indicator (same for initial and refresh)
  const isRefreshing = isLoading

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

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyMembers || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                placeholder={t("members.searchPlaceholder")}
                className="rounded-r-none border-r-0 sm:w-72"
              />
              <Button variant="default" onClick={onSearch} className="h-12 rounded-l-none">
                <SearchIcon size="sm" className="mr-2" />
                {t("common.search")}
              </Button>
            </div>
            <Dropdown
              options={roleFilterOptions}
              value={roleFilter}
              onChange={onRoleFilterChange}
              size="md"
              className="min-w-[180px]"
            />
          </div>
        </div>
      )}

      {/* Content */}
      {!hasAnyMembers && !hasActiveFilters && !isLoading ? (
        <EmptyState
          icon={<UsersIcon size="lg" />}
          title={t("members.noMembers")}
          description={t("members.noMembersDescription")}
          action={
            canManageMembers ? { label: t("members.invite"), onClick: onInviteClick } : undefined
          }
        />
      ) : (
        <MemberTable
          members={filteredMembers}
          currentUserId={currentUserId}
          canManageMembers={canManageMembers}
          isOwner={isOwner}
          onEditMember={onEditMember}
          onRemoveMember={onRemoveMember}
          onViewPermissions={onViewPermissions}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
          isRefreshing={isRefreshing}
          emptyState={
            hasActiveFilters ? (
              <div className="text-center">
                <p className="text-gray-500">{t("members.noResults")}</p>
                <Button variant="ghost" onClick={onClearFilters} className="mt-2 text-purple-600">
                  {t("members.clearFilters")}
                </Button>
              </div>
            ) : undefined
          }
        />
      )}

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
                value={newRoleId || ""}
                onChange={(value) => onNewRoleIdChange(value)}
                size="md"
                placeholder={t("invitations.selectRole")}
                fullWidth
              />
            </FormField>

            <ModalFooter>
              <Button variant="outline" onClick={onCloseEditModal} disabled={isUpdating}>
                {t("common.cancel")}
              </Button>
              <Button onClick={onUpdateRole} disabled={isUpdating || !newRoleId}>
                {isUpdating ? t("common.saving") : t("common.saveChanges")}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      {/* Remove Member Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!removingMember}
        onClose={onCloseRemoveModal}
        onConfirm={onConfirmRemoveMember}
        title={t("members.removeMember")}
        message={t("members.removeMessage", {
          name: removingMember?.user?.name || removingMember?.user?.email || "",
        })}
        confirmLabel={t("members.removeConfirm")}
        cancelLabel={t("common.cancel")}
        variant="danger"
        isLoading={isRemoving}
      />

      {/* Effective Permissions Modal */}
      {onClosePermissionsModal && (
        <Modal
          isOpen={!!viewingPermissionsMember}
          onClose={onClosePermissionsModal}
          title={t("members.viewPermissions")}
          size="lg"
        >
          {viewingPermissionsMember && (
            <>
              <div className="mb-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={viewingPermissionsMember.user?.image}
                    fallback={viewingPermissionsMember.user?.name?.[0] || "?"}
                    size="md"
                  />
                  <div>
                    <p className="font-medium text-gray-900">
                      {viewingPermissionsMember.user?.name}
                    </p>
                    <p className="text-sm text-gray-500">{viewingPermissionsMember.user?.email}</p>
                  </div>
                </div>
              </div>
              <EffectivePermissionsPanel
                permissions={effectivePermissions || []}
                isLoading={isLoadingPermissions || false}
              />
              <ModalFooter>
                <Button variant="outline" onClick={onClosePermissionsModal}>
                  {t("common.close")}
                </Button>
              </ModalFooter>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}
