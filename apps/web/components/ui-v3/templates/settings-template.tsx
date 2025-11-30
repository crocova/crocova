"use client"

import type { OrganizationDto } from "@crocova/types"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { Input } from "../atoms/input"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

interface SettingsTemplateProps {
  // Data
  organization: OrganizationDto

  // Form state
  orgName: string
  orgDescription: string
  orgWebsite: string
  orgBillingEmail: string
  canEdit: boolean
  isOwner: boolean

  // Save state
  isSaving: boolean
  successMessage: string | null
  errorMessage: string | null

  // Delete modal state
  showDeleteModal: boolean
  deleteConfirmText: string
  isDeleting: boolean

  // Handlers
  onOrgNameChange: (value: string) => void
  onOrgDescriptionChange: (value: string) => void
  onOrgWebsiteChange: (value: string) => void
  onOrgBillingEmailChange: (value: string) => void
  onSave: () => void
  onOpenDeleteModal: () => void
  onCloseDeleteModal: () => void
  onDeleteConfirmTextChange: (value: string) => void
  onDelete: () => void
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
}: SettingsTemplateProps) {
  return (
    <div className="p-8">
      <PageHeader title="Settings" subtitle="Manage your organization settings" />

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
            General
          </Heading>
          <p className="mt-1 text-sm text-gray-500">Basic organization information</p>

          <div className="mt-6 space-y-4">
            <FormField label="Organization Name" required>
              <Input
                type="text"
                value={orgName}
                onChange={(e) => onOrgNameChange(e.target.value)}
                disabled={!canEdit}
              />
            </FormField>

            <FormField label="Description">
              <Textarea
                value={orgDescription}
                onChange={(e) => onOrgDescriptionChange(e.target.value)}
                placeholder="What does your organization do?"
                disabled={!canEdit}
                className="min-h-[80px]"
              />
            </FormField>

            <FormField label="Website">
              <Input
                type="url"
                value={orgWebsite}
                onChange={(e) => onOrgWebsiteChange(e.target.value)}
                placeholder="https://example.com"
                disabled={!canEdit}
              />
            </FormField>

            <FormField label="Billing Email">
              <Input
                type="email"
                value={orgBillingEmail}
                onChange={(e) => onOrgBillingEmailChange(e.target.value)}
                placeholder="billing@example.com"
                disabled={!canEdit}
              />
            </FormField>
          </div>

          {canEdit && (
            <div className="mt-6 flex justify-end">
              <Button onClick={onSave} disabled={isSaving || !orgName.trim()}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}
        </CardContainer>

        {/* Organization Logo */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            Organization Logo
          </Heading>
          <p className="mt-1 text-sm text-gray-500">Upload your organization&apos;s logo</p>

          <div className="mt-6 flex items-center gap-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-purple-100 text-2xl font-bold text-[#a800b7]">
              {organization.name.charAt(0).toUpperCase()}
            </div>
            {canEdit && (
              <div>
                <Button variant="outline" size="sm" disabled>
                  Upload Logo
                </Button>
                <p className="mt-2 text-xs text-gray-500">Coming soon</p>
              </div>
            )}
          </div>
        </CardContainer>

        {/* Billing */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            Billing
          </Heading>
          <p className="mt-1 text-sm text-gray-500">Manage your subscription and billing</p>

          <div className="mt-6 flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div>
              <p className="font-medium text-gray-900">Current Plan</p>
              <p className="text-sm text-gray-500 capitalize">
                {organization.plan?.toLowerCase() || "Free"} Plan
              </p>
            </div>
            <Badge variant="success">{organization.status?.toLowerCase() || "Active"}</Badge>
          </div>

          {isOwner && (
            <div className="mt-4">
              <Button variant="outline" disabled>
                Upgrade Plan (Coming Soon)
              </Button>
            </div>
          )}
        </CardContainer>

        {/* Danger Zone */}
        {isOwner && (
          <CardContainer padding="md" shadow="sm" className="border-red-200">
            <Heading level={2} size="md" className="text-red-600">
              Danger Zone
            </Heading>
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
                  onClick={onOpenDeleteModal}
                >
                  Delete
                </Button>
              </div>
            </div>
          </CardContainer>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={onCloseDeleteModal}
        title="Delete Organization"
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
          <p className="mt-4 text-sm text-gray-500">
            Are you sure you want to delete this organization? This action cannot be undone. All
            teams, members, and data will be permanently deleted.
          </p>
        </div>

        <div className="mt-6">
          <FormField label={`Type "${organization.name}" to confirm`}>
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
            Cancel
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 active:bg-red-800"
            onClick={onDelete}
            disabled={isDeleting || deleteConfirmText !== organization.name}
          >
            {isDeleting ? "Deleting..." : "Delete Organization"}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
