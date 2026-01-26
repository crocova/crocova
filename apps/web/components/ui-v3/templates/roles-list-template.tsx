"use client"

import { useTranslations } from "@/lib/i18n"
import type { RoleWithMemberCountDto } from "@/types/role"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import {
  ClockIcon,
  CopyIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  TrashIcon,
  UsersIcon,
} from "../atoms/icons"
import { Input } from "../atoms/input"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { RoleTable, type RoleSortColumn, type SortDirection } from "../molecules/role-table"
import { ViewToggle, type ViewMode } from "../molecules/view-toggle"

export type { RoleSortColumn, SortDirection, ViewMode }

interface RolesListTemplateProps {
  // Data
  readonly roles: RoleWithMemberCountDto[]

  // State
  readonly isLoading: boolean
  readonly canManageRoles: boolean
  readonly highlightedRoleId?: string | null

  // Search
  readonly searchQuery: string
  readonly onSearchChange: (query: string) => void
  readonly onSearch: () => void

  // View mode
  readonly viewMode: ViewMode
  readonly onViewModeChange: (mode: ViewMode) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (count: number) => void

  // Sorting
  readonly sortColumn: RoleSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: RoleSortColumn) => void

  // Delete modal state
  readonly showDeleteConfirm: boolean
  readonly showDuplicateModal: boolean
  readonly deletingRole: RoleWithMemberCountDto | null

  // Duplicate form state
  readonly duplicateName: string

  // Action states
  readonly isDeleting: boolean
  readonly isDuplicating: boolean
  readonly error: string | null

  // Flags for empty state detection
  readonly hasAnyRoles: boolean
  readonly hasActiveFilters: boolean

  // Navigation
  readonly onViewAuditLog?: () => void

  // Handlers
  readonly onCreateRole: () => void
  readonly onEditRole: (role: RoleWithMemberCountDto) => void
  readonly onOpenDeleteConfirm: (role: RoleWithMemberCountDto) => void
  readonly onCloseDeleteConfirm: () => void
  readonly onOpenDuplicateModal: (role: RoleWithMemberCountDto) => void
  readonly onCloseDuplicateModal: () => void
  readonly onClearFilters?: () => void

  // Form handlers
  readonly onDuplicateNameChange: (value: string) => void

  // Actions
  readonly onDeleteRole: () => void
  readonly onDuplicateRole: (e: React.FormEvent) => void
}

export function RolesListTemplate({
  roles,
  isLoading,
  canManageRoles,
  highlightedRoleId,
  searchQuery,
  onSearchChange,
  onSearch,
  viewMode,
  onViewModeChange,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  sortColumn,
  sortDirection,
  onSort,
  showDeleteConfirm,
  showDuplicateModal,
  deletingRole,
  duplicateName,
  isDeleting,
  isDuplicating,
  error,
  hasAnyRoles,
  hasActiveFilters,
  onCreateRole,
  onEditRole,
  onOpenDeleteConfirm,
  onCloseDeleteConfirm,
  onOpenDuplicateModal,
  onCloseDuplicateModal,
  onClearFilters,
  onViewAuditLog,
  onDuplicateNameChange,
  onDeleteRole,
  onDuplicateRole,
}: RolesListTemplateProps) {
  const t = useTranslations()

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  // Loading state - for subtle loading indicator
  const isRefreshing = isLoading

  // Helper to render content based on state
  function renderRolesContent() {
    if (!hasAnyRoles && !hasActiveFilters && !isLoading) {
      return (
        <EmptyState
          icon={<ShieldIcon size="lg" />}
          title={t("rolesManagement.noRoles")}
          description={t("rolesManagement.noRolesDescription")}
          action={
            canManageRoles
              ? { label: t("rolesManagement.createRole"), onClick: onCreateRole }
              : undefined
          }
        />
      )
    }

    if (viewMode === "list") {
      return (
        <RoleTable
          roles={roles}
          onEdit={onEditRole}
          onDelete={onOpenDeleteConfirm}
          onDuplicate={onOpenDuplicateModal}
          canManage={canManageRoles}
          highlightedRoleId={highlightedRoleId}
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
                <p className="text-gray-500">{t("rolesManagement.noResults")}</p>
                <Button
                  variant="ghost"
                  onClick={() => onClearFilters?.()}
                  className="mt-2 text-purple-600"
                >
                  {t("rolesManagement.clearFilters")}
                </Button>
              </div>
            ) : undefined
          }
        />
      )
    }

    return (
      <div
        className={
          isRefreshing ? "pointer-events-none opacity-50 transition-opacity duration-200" : ""
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* Add Card */}
          {canManageRoles && (
            <Button
              variant="ghost"
              onClick={onCreateRole}
              className="flex h-auto min-h-[200px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-gray-500 transition-colors hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
            >
              <PlusIcon size="lg" className="mb-2" />
              <span className="text-sm font-medium">{t("rolesManagement.createNew")}</span>
            </Button>
          )}

          {/* No results message for card view */}
          {roles.length === 0 && hasActiveFilters && (
            <div className="col-span-full py-12 text-center">
              <p className="text-gray-500">{t("rolesManagement.noResults")}</p>
              <Button
                variant="ghost"
                onClick={() => onClearFilters?.()}
                className="mt-2 text-purple-600"
              >
                {t("rolesManagement.clearFilters")}
              </Button>
            </div>
          )}

          {/* Role Cards */}
          {roles.map((role) => (
            <CardContainer
              key={role.id}
              padding="md"
              shadow="sm"
              className={`transition-shadow hover:shadow-md ${
                highlightedRoleId === role.id ? "ring-2 ring-purple-500 ring-offset-2" : ""
              }`}
            >
              <div className="mb-4 flex items-start justify-between">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg text-lg font-bold text-white"
                  style={{ backgroundColor: role.color || "#6B7280" }}
                >
                  {role.name.charAt(0).toUpperCase()}
                </div>
                {role.isSystem && (
                  <Badge variant="info" size="sm">
                    {t("rolesManagement.systemRole")}
                  </Badge>
                )}
              </div>

              <Heading level={3} size="md">
                {role.name}
              </Heading>
              <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                {role.description || t("rolesManagement.noDescription")}
              </p>

              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <UsersIcon size="sm" />
                <span>
                  {role.memberCount}{" "}
                  {role.memberCount === 1
                    ? t("rolesManagement.member")
                    : t("rolesManagement.members")}
                </span>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">
                  {t("rolesManagement.created")} {formatDate(role.createdAt)}
                </p>
              </div>

              {canManageRoles && (
                <div className="mt-4 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEditRole(role)}
                    className="flex-1"
                  >
                    <EditIcon size="sm" className="mr-1" />
                    {role.isSystem ? t("common.view") : t("common.edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenDuplicateModal(role)}
                    title={t("rolesManagement.duplicate")}
                  >
                    <CopyIcon size="sm" />
                  </Button>
                  {!role.isSystem && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenDeleteConfirm(role)}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      title={t("common.delete")}
                    >
                      <TrashIcon size="sm" />
                    </Button>
                  )}
                </div>
              )}
            </CardContainer>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("rolesManagement.title")}
        subtitle={t("rolesManagement.subtitle")}
        actions={
          <div className="flex items-center gap-2">
            {onViewAuditLog && (
              <Button variant="outline" onClick={onViewAuditLog}>
                <ClockIcon size="sm" className="mr-2" />
                {t("rolesManagement.auditLog")}
              </Button>
            )}
            {canManageRoles && (
              <Button onClick={onCreateRole}>
                <PlusIcon size="sm" className="mr-2" />
                {t("rolesManagement.createRole")}
              </Button>
            )}
          </div>
        }
      />

      {/* Filters - always show when loading, have data, or have active filters */}
      {(isLoading || hasAnyRoles || hasActiveFilters) && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                placeholder={t("rolesManagement.searchPlaceholder")}
                className="rounded-r-none border-r-0 sm:w-72"
              />
              <Button variant="default" onClick={onSearch} className="h-12 rounded-l-none">
                <SearchIcon size="sm" className="mr-2" />
                {t("common.search")}
              </Button>
            </div>
          </div>
          <ViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      )}

      {/* Content */}
      {renderRolesContent()}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={onCloseDeleteConfirm}
        title={t("rolesManagement.deleteRole")}
        size="sm"
      >
        <div className="py-4">
          <p className="text-gray-600">
            {t("rolesManagement.deleteConfirmation", { name: deletingRole?.name || "" })}
          </p>
          {deletingRole && deletingRole.memberCount > 0 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              {t("rolesManagement.deleteWithMembers", { count: deletingRole.memberCount })}
            </div>
          )}
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={onCloseDeleteConfirm} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="warning"
            onClick={onDeleteRole}
            disabled={isDeleting || (deletingRole?.memberCount ?? 0) > 0}
          >
            {isDeleting ? t("common.deleting") : t("common.delete")}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Duplicate Modal */}
      <Modal
        isOpen={showDuplicateModal}
        onClose={onCloseDuplicateModal}
        title={t("rolesManagement.duplicateRole")}
        size="sm"
      >
        <Form onSubmit={onDuplicateRole} spacing="md">
          <FormField label={t("rolesManagement.newRoleName")} required>
            <Input
              type="text"
              value={duplicateName}
              onChange={(e) => onDuplicateNameChange(e.target.value)}
              placeholder={t("rolesManagement.newRoleNamePlaceholder")}
              required
            />
          </FormField>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCloseDuplicateModal}
              disabled={isDuplicating}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isDuplicating || !duplicateName.trim()}>
              {isDuplicating ? t("common.duplicating") : t("rolesManagement.duplicate")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  )
}
