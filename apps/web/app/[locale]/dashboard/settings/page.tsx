"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { SettingsTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

export default function SettingsPage() {
  const router = useRouter()
  const params = useParams()
  const locale = (params?.locale as string) || "en"
  const { currentOrganization, isOwner, isAdmin, refreshOrganization, refreshOrganizations } =
    useOrganization()
  const t = useTranslations()

  const [orgName, setOrgName] = useState("")
  const [orgDescription, setOrgDescription] = useState("")
  const [orgWebsite, setOrgWebsite] = useState("")
  const [orgBillingEmail, setOrgBillingEmail] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Initialize form with current organization data
  useEffect(() => {
    if (currentOrganization) {
      setOrgName(currentOrganization.name || "")
      setOrgDescription(currentOrganization.description || "")
      setOrgWebsite(currentOrganization.website || "")
      setOrgBillingEmail(currentOrganization.billingEmail || "")
    }
  }, [currentOrganization])

  const handleSave = async () => {
    if (!currentOrganization) return

    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      await apiClient.updateOrganization(currentOrganization.id, {
        name: orgName.trim(),
        description: orgDescription.trim() || undefined,
        website: orgWebsite.trim() || undefined,
        billingEmail: orgBillingEmail.trim() || undefined,
      })
      await refreshOrganization()
      await refreshOrganizations()
      setSuccess("Settings saved successfully")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!currentOrganization || deleteConfirmText !== currentOrganization.name) return

    setIsDeleting(true)
    setError(null)

    try {
      await apiClient.deleteOrganization(currentOrganization.id)
      await refreshOrganizations()
      router.push(`/${locale}/dashboard`)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Failed to delete organization")
      setIsDeleting(false)
    }
  }

  const handleCloseDeleteModal = () => {
    setShowDeleteConfirm(false)
    setDeleteConfirmText("")
  }

  const handleLogoUpload = async (file: File) => {
    if (!currentOrganization) return

    setError(null)
    setSuccess(null)

    try {
      await apiClient.uploadOrganizationLogo(currentOrganization.id, file)
      await refreshOrganization()
      setSuccess(t("settings.logoUpdated"))
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t("settings.logoUploadFailed")
      setError(errorMessage)
      throw err
    }
  }

  const handleLogoDelete = async () => {
    if (!currentOrganization) return

    setError(null)
    setSuccess(null)

    try {
      await apiClient.deleteOrganizationLogo(currentOrganization.id)
      await refreshOrganization()
      setSuccess(t("settings.logoRemoved"))
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t("settings.logoDeleteFailed")
      setError(errorMessage)
      throw err
    }
  }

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

  const canEdit = isOwner || isAdmin

  return (
    <SettingsTemplate
      organization={currentOrganization}
      orgName={orgName}
      orgDescription={orgDescription}
      orgWebsite={orgWebsite}
      orgBillingEmail={orgBillingEmail}
      canEdit={canEdit}
      isOwner={isOwner}
      isSaving={isSaving}
      successMessage={success}
      errorMessage={error}
      showDeleteModal={showDeleteConfirm}
      deleteConfirmText={deleteConfirmText}
      isDeleting={isDeleting}
      onOrgNameChange={setOrgName}
      onOrgDescriptionChange={setOrgDescription}
      onOrgWebsiteChange={setOrgWebsite}
      onOrgBillingEmailChange={setOrgBillingEmail}
      onSave={handleSave}
      onOpenDeleteModal={() => setShowDeleteConfirm(true)}
      onCloseDeleteModal={handleCloseDeleteModal}
      onDeleteConfirmTextChange={setDeleteConfirmText}
      onDelete={handleDelete}
      onLogoUpload={handleLogoUpload}
      onLogoDelete={handleLogoDelete}
    />
  )
}
