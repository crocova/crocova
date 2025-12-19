"use client"

import { OrganizationRole, type OrganizationMemberWithUserDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { PlusIcon, SearchIcon, UsersIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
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
  readonly newRole: OrganizationRole
  readonly isUpdating: boolean

  // Handlers
  readonly onSearchChange: (value: string) => void
  readonly onSearch: () => void
  readonly onRoleFilterChange: (value: string) => void
  readonly onInviteClick: () => void
  readonly onEditMember: (member: OrganizationMemberWithUserDto) => void
  readonly onCloseEditModal: () => void
  readonly onNewRoleChange: (role: OrganizationRole) => void
  readonly onUpdateRole: () => void
  readonly onRemoveMember: (userId: string) => void
  readonly onClearFilters?: () => void
}

export function MembersTemplate({
  members,
  filteredMembers,
  currentUserId,
  totalMembers,
  isLoading,
  searchQuery,
  roleFilter,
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
  newRole,
  isUpdating,
  onSearchChange,
  onSearch,
  onRoleFilterChange,
  onInviteClick,
  onEditMember,
  onCloseEditModal,
  onNewRoleChange,
  onUpdateRole,
  onRemoveMember,
  onClearFilters,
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
              className="w-auto"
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
