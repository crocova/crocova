"use client"

import type { OrganizationDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { Heading } from "../atoms/heading"
import { Input } from "../atoms/input"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { ImageUpload } from "../molecules/image-upload"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

interface TransferOwnershipMember {
  readonly userId: string
  readonly name: string | null
  readonly email: string
  readonly image: string | null
}

interface SettingsTemplateProps {
  // Data
  readonly organization: OrganizationDto

  // Form state
  readonly orgName: string
  readonly orgDescription: string
  readonly orgWebsite: string
  readonly orgBillingEmail: string
  readonly canEdit: boolean
  readonly isOwner: boolean

  // Save state
  readonly isSaving: boolean
  readonly successMessage: string | null
  readonly errorMessage: string | null

  // Delete modal state
  readonly showDeleteModal: boolean
  readonly deleteConfirmText: string
  readonly isDeleting: boolean

  // Transfer ownership state
  readonly showTransferModal?: boolean
  readonly transferMembers?: TransferOwnershipMember[]
  readonly selectedTransferUserId?: string | null
  readonly transferConfirmText?: string
  readonly isTransferring?: boolean

  // Handlers
  readonly onOrgNameChange: (value: string) => void
  readonly onOrgDescriptionChange: (value: string) => void
  readonly onOrgWebsiteChange: (value: string) => void
  readonly onOrgBillingEmailChange: (value: string) => void
  readonly onSave: () => void
  readonly onOpenDeleteModal: () => void
  readonly onCloseDeleteModal: () => void
  readonly onDeleteConfirmTextChange: (value: string) => void
  readonly onDelete: () => void
  readonly onLogoUpload: (file: File) => Promise<void>
  readonly onLogoDelete: () => Promise<void>
  readonly onOpenTransferModal?: () => void
  readonly onCloseTransferModal?: () => void
  readonly onTransferUserIdChange?: (userId: string) => void
  readonly onTransferConfirmTextChange?: (value: string) => void
  readonly onTransferOwnership?: () => void
}

export function SettingsTemplate({
  organization,
  orgName,
  orgDescription,
  orgWebsite,
  orgBillingEmail,
  canEdit,
  isOwner,
  isSaving,
  successMessage,
  errorMessage,
  showDeleteModal,
  deleteConfirmText,
  isDeleting,
  onOrgNameChange,
  onOrgDescriptionChange,
  onOrgWebsiteChange,
  onOrgBillingEmailChange,
  onSave,
  onOpenDeleteModal,
  onCloseDeleteModal,
  onDeleteConfirmTextChange,
  onDelete,
  onLogoUpload,
  onLogoDelete,
  showTransferModal,
  transferMembers,
  selectedTransferUserId,
  transferConfirmText,
  isTransferring,
  onOpenTransferModal,
  onCloseTransferModal,
  onTransferUserIdChange,
  onTransferConfirmTextChange,
  onTransferOwnership,
}: SettingsTemplateProps) {
  const t = useTranslations()

  return (
    <div className="p-8">
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />

      <div className="max-w-2xl space-y-6">
        {/* Success/Error Messages */}
        {successMessage && (
          <div className="rounded-lg bg-green-50 p-4 text-sm text-green-600">{successMessage}</div>
        )}
        {errorMessage && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{errorMessage}</div>
        )}

        {/* General Settings */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            {t("settings.general")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("settings.generalDescription")}</p>

          <div className="mt-6 space-y-4">
            <FormField label={t("settings.name")} required>
              <Input
                type="text"
                value={orgName}
                onChange={(e) => onOrgNameChange(e.target.value)}
                disabled={!canEdit}
              />
            </FormField>

            <FormField label={t("settings.description")}>
              <Textarea
                value={orgDescription}
                onChange={(e) => onOrgDescriptionChange(e.target.value)}
                placeholder={t("settings.descriptionPlaceholder")}
                disabled={!canEdit}
                className="min-h-[80px]"
              />
            </FormField>

            <FormField label={t("settings.website")}>
              <Input
                type="url"
                value={orgWebsite}
                onChange={(e) => onOrgWebsiteChange(e.target.value)}
                placeholder={t("settings.websitePlaceholder")}
                disabled={!canEdit}
              />
            </FormField>

            <FormField label={t("settings.billingEmail")}>
              <Input
                type="email"
                value={orgBillingEmail}
                onChange={(e) => onOrgBillingEmailChange(e.target.value)}
                placeholder={t("settings.billingEmailPlaceholder")}
                disabled={!canEdit}
              />
            </FormField>
          </div>

          {canEdit && (
            <div className="mt-6 flex justify-end">
              <Button onClick={onSave} disabled={isSaving || !orgName.trim()}>
                {isSaving ? t("common.saving") : t("common.saveChanges")}
              </Button>
            </div>
          )}
        </CardContainer>

        {/* Organization Logo */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            {t("settings.logo")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("settings.logoDescription")}</p>

          <div className="mt-6">
            <ImageUpload
              currentImageUrl={organization.logo}
              placeholderText={organization.name.charAt(0).toUpperCase()}
              onUpload={onLogoUpload}
              onDelete={onLogoDelete}
              disabled={!canEdit}
              maxSizeMB={5}
            />
          </div>
        </CardContainer>

        {/* Billing */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            {t("billing.title")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("billing.subtitle")}</p>

          <div className="mt-6 flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div>
              <p className="font-medium text-gray-900">{t("billing.currentPlan")}</p>
              <p className="text-sm text-gray-500 capitalize">
                {organization.plan?.toLowerCase() || "Free"} Plan
              </p>
            </div>
            <Badge variant="success">{organization.status?.toLowerCase() || "Active"}</Badge>
          </div>

          {isOwner && (
            <div className="mt-4">
              <Button variant="outline" disabled>
                {t("billing.upgradePlan")}
              </Button>
            </div>
          )}
        </CardContainer>

        {/* Danger Zone */}
        {isOwner && (
          <CardContainer padding="md" shadow="sm" className="border-red-200">
            <Heading level={2} size="md" className="text-red-600">
              {t("dangerZone.title")}
            </Heading>
            <p className="mt-1 text-sm text-gray-500">{t("dangerZone.subtitle")}</p>

            <div className="mt-6 space-y-4">
              {onOpenTransferModal && (
                <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <div>
                    <p className="font-medium text-amber-700">
                      {t("dangerZone.transferOwnership")}
                    </p>
                    <p className="text-sm text-amber-600">
                      {t("dangerZone.transferOwnershipDescription")}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-amber-300 text-amber-700 hover:bg-amber-100"
                    onClick={onOpenTransferModal}
                  >
                    {t("dangerZone.transfer")}
                  </Button>
                </div>
              )}
              <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4">
                <div>
                  <p className="font-medium text-red-600">{t("dangerZone.deleteOrganization")}</p>
                  <p className="text-sm text-red-500">
                    {t("dangerZone.deleteOrganizationDescription")}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-600 hover:bg-red-100"
                  onClick={onOpenDeleteModal}
                >
                  {t("common.delete")}
                </Button>
              </div>
            </div>
          </CardContainer>
        )}
      </div>

      {/* Transfer Ownership Modal */}
      {onCloseTransferModal && (
        <Modal
          isOpen={!!showTransferModal}
          onClose={onCloseTransferModal}
          title={t("dangerZone.transferOwnership")}
          size="md"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{t("dangerZone.transferConfirmation")}</p>

            <FormField label={t("dangerZone.selectNewOwner")}>
              <Dropdown
                options={
                  transferMembers?.map((m) => ({
                    value: m.userId,
                    label: m.name || m.email,
                    icon: (
                      <Avatar
                        src={m.image}
                        fallback={m.name?.[0] || m.email[0] || "?"}
                        size="xs"
                        alt={m.name || m.email}
                      />
                    ),
                  })) || []
                }
                value={selectedTransferUserId || ""}
                onChange={(value) => onTransferUserIdChange?.(value)}
                placeholder={t("dangerZone.selectMember")}
                fullWidth
                size="md"
              />
            </FormField>

            <FormField label={t("dangerZone.typeTransferConfirm").replace("{text}", "TRANSFER")}>
              <Input
                type="text"
                value={transferConfirmText || ""}
                onChange={(e) => onTransferConfirmTextChange?.(e.target.value)}
                placeholder="TRANSFER"
              />
            </FormField>
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={onCloseTransferModal} disabled={isTransferring}>
              {t("common.cancel")}
            </Button>
            <Button
              className="bg-amber-600 hover:bg-amber-700 active:bg-amber-800"
              onClick={onTransferOwnership}
              disabled={
                isTransferring || !selectedTransferUserId || transferConfirmText !== "TRANSFER"
              }
            >
              {isTransferring ? t("common.processing") : t("dangerZone.transferOwnership")}
            </Button>
          </ModalFooter>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={onCloseDeleteModal}
        title={t("dangerZone.deleteOrganization")}
        size="md"
        showCloseButton={false}
      >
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
          <p className="mt-4 text-sm text-gray-500">{t("dangerZone.deleteConfirmation")}</p>
        </div>

        <div className="mt-6">
          <FormField label={t("dangerZone.typeToConfirm").replace("{name}", organization.name)}>
            <Input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => onDeleteConfirmTextChange(e.target.value)}
              placeholder={organization.name}
              error={deleteConfirmText.length > 0 && deleteConfirmText !== organization.name}
            />
          </FormField>
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={onCloseDeleteModal} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 active:bg-red-800"
            onClick={onDelete}
            disabled={isDeleting || deleteConfirmText !== organization.name}
          >
            {isDeleting ? t("common.deleting") : t("dangerZone.deleteOrganization")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
