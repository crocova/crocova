"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

import { Button } from "@/components/ui-v3/atoms/button"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { HelpTooltip } from "@/components/ui-v3/atoms/help-tooltip"
import { ChevronRightIcon, HelpCircleIcon, PlusIcon } from "@/components/ui-v3/atoms/icons"
import { Image } from "@/components/ui-v3/atoms/image"
import { RichTextEditor } from "@/components/ui-v3/atoms/rich-text-editor"
import { CollapsibleSection } from "@/components/ui-v3/molecules/collapsible-section"
import { ColorPickerField } from "@/components/ui-v3/molecules/color-picker-field"
import { ConfirmationModal } from "@/components/ui-v3/molecules/confirmation-modal"
import { HeroImageUpload } from "@/components/ui-v3/molecules/hero-image-upload"
import { PageHeader } from "@/components/ui-v3/molecules/page-header"
import { PerksSection, WidgetSection } from "@/components/ui-v3/organisms/career-page-editor"
import { CareerPageHelpModal } from "@/components/ui-v3/organisms/career-page-help"
import { CareerPageEditSkeletonTemplate } from "@/components/ui-v3/templates/career-page-edit-skeleton-template"
import {
  CareerPageFormTemplate,
  type CareerPageFormData,
} from "@/components/ui-v3/templates/career-page-form-template"
import { useNavigationGuard } from "@/contexts/navigation-guard"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { SocialIcon } from "@/lib/social-icons"
import { cn } from "@/lib/utils"

// Career page types
interface Perk {
  id: string
  icon: string
  title: string
  description?: string
  order: number
}

interface SocialLinks {
  twitter?: string
  linkedin?: string
  facebook?: string
  instagram?: string
  glassdoor?: string
  website?: string
}

interface CareerPageData {
  id: string
  organizationId: string
  status: "DRAFT" | "PUBLISHED"
  sectionsOrder: string[]
  primaryColor?: string
  secondaryColor?: string
  heroImageUrl?: string
  heroOverlayColor?: string
  heroOverlayOpacity?: number
  heroHeadline?: string
  heroSubheadline?: string
  heroLogoPosition?: string
  heroLogoSize?: string
  heroShowHeadline?: boolean
  heroShowBackground?: boolean
  aboutTitle?: string
  aboutContent?: string
  gaTrackingId?: string
  customHeadCode?: string
  customBodyCode?: string
  socialLinks?: SocialLinks
  jobsShowSearch: boolean
  perks: Perk[]
}

// Section divider component
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

function CareerPageContent() {
  const routeParams = useParams()
  const router = useRouter()
  const locale = routeParams.locale as string
  const { currentOrganization, canManageTeams: canManage } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const { setGuard, requestNavigation } = useNavigationGuard()

  // Entry animation state
  const [isVisible, setIsVisible] = useState(false)
  const [entryAnimationComplete, setEntryAnimationComplete] = useState(false)

  // Collapse sidebar ONLY after entry animation completes (event-driven, no delays)
  useAutoCollapseSidebar(entryAnimationComplete)

  // State - careerPage is the server state, formData is the local UI state
  const [careerPage, setCareerPage] = useState<CareerPageData | null>(null)
  const [formData, setFormData] = useState<CareerPageData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [showUnpublishModal, setShowUnpublishModal] = useState(false)

  // Track if form has unsaved changes (dirty state)
  const isDirty = useMemo(() => {
    if (!formData || !careerPage) return false

    // Compare form fields (not perks - they're synced immediately via separate API calls)
    return (
      formData.heroHeadline !== careerPage.heroHeadline ||
      formData.heroSubheadline !== careerPage.heroSubheadline ||
      formData.primaryColor !== careerPage.primaryColor ||
      formData.secondaryColor !== careerPage.secondaryColor ||
      formData.heroImageUrl !== careerPage.heroImageUrl ||
      formData.heroOverlayColor !== careerPage.heroOverlayColor ||
      formData.heroOverlayOpacity !== careerPage.heroOverlayOpacity ||
      formData.heroLogoPosition !== careerPage.heroLogoPosition ||
      formData.heroLogoSize !== careerPage.heroLogoSize ||
      formData.heroShowHeadline !== careerPage.heroShowHeadline ||
      formData.heroShowBackground !== careerPage.heroShowBackground ||
      formData.aboutTitle !== careerPage.aboutTitle ||
      formData.aboutContent !== careerPage.aboutContent ||
      formData.gaTrackingId !== careerPage.gaTrackingId ||
      formData.customHeadCode !== careerPage.customHeadCode ||
      formData.customBodyCode !== careerPage.customBodyCode ||
      JSON.stringify(formData.socialLinks) !== JSON.stringify(careerPage.socialLinks) ||
      formData.jobsShowSearch !== careerPage.jobsShowSearch
    )
  }, [formData, careerPage])

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Handle transition end for entry animation
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent) => {
      // Only respond to opacity to avoid double-fire from transform
      if (e.propertyName === "opacity" && !entryAnimationComplete) {
        setEntryAnimationComplete(true)
      }
    },
    [entryAnimationComplete]
  )

  // Warn user before leaving page with unsaved changes (browser close/refresh)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = "" // Required for Chrome
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  // Fetch career page
  const fetchCareerPage = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const data = (await apiClient.getCareerPage(currentOrganization.id)) as CareerPageData | null
      setCareerPage(data)
      setFormData(data) // Sync local form data
    } catch (error: unknown) {
      const err = error as { response?: { status?: number } }
      if (err?.response?.status !== 404) {
        console.error("Failed to fetch career page:", error)
        notify.error(t("careerPage.notifications.loadFailed"))
      }
      setCareerPage(null)
      setFormData(null)
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, notify, t])

  useEffect(() => {
    fetchCareerPage()
  }, [fetchCareerPage])

  // Create career page
  const handleCreate = async () => {
    if (!currentOrganization) return

    setIsCreating(true)
    try {
      const data = (await apiClient.createCareerPage(currentOrganization.id, {
        heroHeadline: "Join Our Team",
        heroSubheadline: "Build the future with us",
        aboutTitle: "About Us",
      })) as CareerPageData
      setCareerPage(data)
      setFormData(data) // Sync local form data
      notify.success(t("careerPage.notifications.created"))
    } catch (error) {
      console.error("Failed to create career page:", error)
      notify.error(t("careerPage.notifications.createFailed"))
    } finally {
      setIsCreating(false)
    }
  }

  // Update handler - immediate local update only (no auto-save)
  const handleUpdate = (data: Partial<CareerPageData>) => {
    // Immediate local update for responsive UI preview
    setFormData((prev) => (prev ? { ...prev, ...data } : null))
  }

  // Build the payload for saving career page data
  const buildSavePayload = useCallback(
    (data: CareerPageData) => ({
      heroHeadline: data.heroHeadline,
      heroSubheadline: data.heroSubheadline,
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      heroImageUrl: data.heroImageUrl,
      heroOverlayColor: data.heroOverlayColor,
      heroOverlayOpacity: data.heroOverlayOpacity,
      heroLogoPosition: data.heroLogoPosition,
      heroLogoSize: data.heroLogoSize,
      heroShowHeadline: data.heroShowHeadline,
      heroShowBackground: data.heroShowBackground,
      aboutTitle: data.aboutTitle,
      aboutContent: data.aboutContent,
      gaTrackingId: data.gaTrackingId,
      customHeadCode: data.customHeadCode,
      customBodyCode: data.customBodyCode,
      socialLinks: data.socialLinks,
      jobsShowSearch: data.jobsShowSearch,
    }),
    []
  )

  // Save handler - explicitly save all form changes to the server
  const handleSave = useCallback(async () => {
    if (!currentOrganization || !formData || !isDirty) return

    setIsSaving(true)
    try {
      const updated = (await apiClient.updateCareerPage(
        currentOrganization.id,
        buildSavePayload(formData)
      )) as CareerPageData
      setCareerPage(updated)
      setFormData(updated)
      notify.success(t("common.saved"))
    } catch (error) {
      console.error("Failed to save career page:", error)
      notify.error(t("careerPage.notifications.saveFailed"))
    } finally {
      setIsSaving(false)
    }
  }, [currentOrganization, formData, isDirty, notify, t, buildSavePayload])

  // Register with navigation guard for in-app navigation
  useEffect(() => {
    setGuard({ isDirty })
    return () => setGuard(null) // Cleanup on unmount
  }, [isDirty, setGuard])

  // Publish (auto-saves first if there are unsaved changes)
  const handlePublish = async () => {
    if (!currentOrganization || !careerPage) return

    setIsPublishing(true)
    try {
      // Auto-save any pending changes first
      if (isDirty && formData) {
        await apiClient.updateCareerPage(currentOrganization.id, buildSavePayload(formData))
      }

      const data = (await apiClient.publishCareerPage(currentOrganization.id)) as CareerPageData
      setCareerPage(data)
      setFormData(data)
      notify.success(t("careerPage.notifications.published"))
    } catch (error) {
      console.error("Failed to publish career page:", error)
      notify.error(t("careerPage.notifications.publishFailed"))
    } finally {
      setIsPublishing(false)
    }
  }

  // Unpublish
  const handleUnpublish = async () => {
    if (!currentOrganization || !careerPage) return

    setIsPublishing(true)
    try {
      const data = (await apiClient.unpublishCareerPage(currentOrganization.id)) as CareerPageData
      setCareerPage(data)
      notify.success(t("careerPage.notifications.unpublished"))
    } catch (error) {
      console.error("Failed to unpublish career page:", error)
      notify.error(t("careerPage.notifications.unpublishFailed"))
    } finally {
      setIsPublishing(false)
    }
  }

  // Show unpublish confirmation modal
  const handleUnpublishClick = () => {
    setShowUnpublishModal(true)
  }

  // Confirm unpublish action
  const handleConfirmUnpublish = async () => {
    await handleUnpublish()
    setShowUnpublishModal(false)
  }

  // Cancel - go back to dashboard (navigation guard handles unsaved changes)
  const handleCancel = () => {
    const dashboardUrl = `/${locale}/dashboard`
    const allowed = requestNavigation(dashboardUrl)
    if (allowed) {
      router.push(dashboardUrl)
    }
  }

  // Copy public URL to clipboard
  const handleCopyLink = () => {
    if (careerPage?.status === "PUBLISHED" && currentOrganization) {
      const publicUrl = `${window.location.origin}/${locale}/careers/${currentOrganization.slug}`
      navigator.clipboard.writeText(publicUrl)
      notify.success(t("careerPage.actions.linkCopied"))
    }
  }

  // Open public page in new tab
  const handleOpenLink = () => {
    if (careerPage?.status === "PUBLISHED" && currentOrganization) {
      const publicUrl = `${window.location.origin}/${locale}/careers/${currentOrganization.slug}`
      window.open(publicUrl, "_blank")
    }
  }

  // Perks handlers
  const handleAddPerk = async (data: { icon: string; title: string; description?: string }) => {
    if (!currentOrganization) return
    const perk = (await apiClient.createCareerPagePerk(currentOrganization.id, data)) as Perk
    setCareerPage((prev) => (prev ? { ...prev, perks: [...prev.perks, perk] } : null))
    setFormData((prev) => (prev ? { ...prev, perks: [...prev.perks, perk] } : null))
  }

  const handleUpdatePerk = async (
    id: string,
    data: { icon?: string; title?: string; description?: string }
  ) => {
    if (!currentOrganization) return
    const perk = (await apiClient.updateCareerPagePerk(currentOrganization.id, id, data)) as Perk
    setCareerPage((prev) =>
      prev ? { ...prev, perks: prev.perks.map((p) => (p.id === id ? perk : p)) } : null
    )
    setFormData((prev) =>
      prev ? { ...prev, perks: prev.perks.map((p) => (p.id === id ? perk : p)) } : null
    )
  }

  const handleDeletePerk = async (id: string) => {
    if (!currentOrganization) return
    await apiClient.deleteCareerPagePerk(currentOrganization.id, id)
    setCareerPage((prev) =>
      prev ? { ...prev, perks: prev.perks.filter((p) => p.id !== id) } : null
    )
    setFormData((prev) => (prev ? { ...prev, perks: prev.perks.filter((p) => p.id !== id) } : null))
  }

  const handleReorderPerks = async (newPerks: Perk[]) => {
    if (!currentOrganization) return
    const ids = newPerks.map((p) => p.id)

    // Update order property on each perk for optimistic update
    const perksWithUpdatedOrder = newPerks.map((perk, index) => ({
      ...perk,
      order: index,
    }))

    // Optimistic update with correct order values
    setCareerPage((prev) => (prev ? { ...prev, perks: perksWithUpdatedOrder } : null))
    setFormData((prev) => (prev ? { ...prev, perks: perksWithUpdatedOrder } : null))
    // Sync to backend
    await apiClient.reorderCareerPagePerks(currentOrganization.id, ids)
  }

  // Hero image handlers
  const handleHeroImageUpload = async (file: File) => {
    if (!currentOrganization) return
    const result = await apiClient.uploadCareerPageHeroImage(currentOrganization.id, file)
    handleUpdate({ heroImageUrl: result.url })
  }

  const handleHeroImageDelete = async () => {
    if (!currentOrganization) return
    await apiClient.deleteCareerPageHeroImage(currentOrganization.id)
    handleUpdate({ heroImageUrl: "" })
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

  // Render career page builder with new template
  // Use formData for preview (shows current edits), but careerPage.status for published state
  const previewData = formData ? { ...formData, status: careerPage?.status || "DRAFT" } : careerPage

  const isPublished = careerPage?.status === "PUBLISHED"

  // Loading state - show skeleton
  if (isLoading) {
    return (
      <div
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          "transition-all duration-300 ease-out",
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        )}
      >
        <CareerPageEditSkeletonTemplate />
      </div>
    )
  }

  // No career page - show create prompt
  if (!careerPage) {
    return (
      <div
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          "p-8 transition-all duration-300 ease-out",
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        )}
      >
        <PageHeader title={t("careerPage.title")} subtitle={t("careerPage.subtitle")} />

        <div className="mt-12 flex flex-col items-center justify-center rounded-sm border-2 border-dashed border-gray-200 bg-gray-50 py-16">
          <div className="text-center">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              {t("careerPage.noCareerPage")}
            </h3>
            <p className="mb-6 max-w-sm text-gray-600">{t("careerPage.noCareerPageDescription")}</p>
            {canManage && (
              <Button onClick={handleCreate} disabled={isCreating}>
                <PlusIcon size="sm" className="mr-2" />
                {isCreating ? t("careerPage.creating") : t("careerPage.create")}
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      onTransitionEnd={handleTransitionEnd}
      className={cn(
        "transition-all duration-300 ease-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      <CareerPageFormTemplate
        careerPage={previewData as CareerPageFormData}
        organizationName={currentOrganization.name}
        organizationLogo={currentOrganization.logo ?? undefined}
        organizationSlug={currentOrganization.slug}
        locale={locale}
        isSaving={isSaving}
        isPublishing={isPublishing}
        isDirty={isDirty}
        onCancel={handleCancel}
        onSave={handleSave}
        onPublish={handlePublish}
        onUnpublish={handleUnpublishClick}
        copyLinkAction={{
          label: t("careerPage.actions.copyLink"),
          onClick: handleCopyLink,
          disabled: !isPublished,
          title: t("careerPage.actions.copyLink"),
        }}
        openLinkAction={{
          label: t("careerPage.actions.openLink"),
          onClick: handleOpenLink,
          disabled: !isPublished,
          title: t("careerPage.actions.openLink"),
        }}
        versionHistoryConfig={{
          label: t("careerPage.versionHistory.label"),
          title: t("careerPage.versionHistory.title"),
          organizationId: currentOrganization.id,
          onRestore: fetchCareerPage,
        }}
      >
        {/* Header with Help Button */}
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <Heading level={2} size="md" className="text-gray-900">
              {t("careerPage.formPanelTitle")}
            </Heading>
            <p className="mt-1 text-sm text-gray-500">{t("careerPage.subtitle")}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowHelpModal(true)}
            className="gap-1.5 text-gray-400 hover:text-gray-600"
          >
            <HelpCircleIcon size="sm" />
            <span>{t("common.help")}</span>
          </Button>
        </div>

        <CareerPageHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />

        <ConfirmationModal
          isOpen={showUnpublishModal}
          onClose={() => setShowUnpublishModal(false)}
          onConfirm={handleConfirmUnpublish}
          title={t("careerPage.unpublishConfirm.title")}
          message={t("careerPage.unpublishConfirm.message")}
          confirmLabel={t("careerPage.unpublish")}
          cancelLabel={t("common.cancel")}
          variant="warning"
          isLoading={isPublishing}
        />

        {/* Branding Section */}
        <CollapsibleSection
          id="branding"
          title={t("careerPage.sections.branding")}
          description={t("careerPage.sections.brandingDescription")}
          defaultExpanded
        >
          <div className="space-y-6">
            {/* Logo Display */}
            <div className="rounded-sm border border-gray-100 bg-gray-50/50 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-sm border border-gray-200 bg-white">
                  {currentOrganization.logo ? (
                    <div className="relative h-full w-full">
                      <Image
                        src={currentOrganization.logo}
                        alt={currentOrganization.name}
                        fill
                        className="object-contain p-2"
                        sizes="64px"
                      />
                    </div>
                  ) : (
                    <span className="text-xl font-bold text-purple-600">
                      {currentOrganization.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-900">
                    {t("careerPage.branding.logo")}
                    <HelpTooltip content={t("careerPage.help.branding.logo")} />
                  </h4>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {t("careerPage.branding.logoDescription")}
                  </p>
                  <Link
                    href={`/${locale}/dashboard/settings`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-purple-600 hover:text-purple-700"
                  >
                    {t("careerPage.branding.changeInSettings")}
                    <ChevronRightIcon size="xs" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Brand Colors */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-medium text-gray-900">
                  {t("careerPage.branding.brandColors")}
                </h4>
                <span className="inline-flex items-center gap-1.5">
                  <HelpTooltip content={t("careerPage.help.branding.resetColors")} />
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdate({ primaryColor: "#fcfcfd", secondaryColor: "#84038e" })
                    }
                    disabled={!canManage}
                    className="text-xs text-purple-600 hover:text-purple-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t("careerPage.branding.resetColors")}
                  </button>
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ColorPickerField
                  label={t("careerPage.branding.primaryColor")}
                  description={t("careerPage.branding.primaryColorDescription")}
                  value={formData?.primaryColor || "#fcfcfd"}
                  onChange={(color) => handleUpdate({ primaryColor: color })}
                  disabled={!canManage}
                />
                <ColorPickerField
                  label={t("careerPage.branding.secondaryColor")}
                  description={t("careerPage.branding.secondaryColorDescription")}
                  value={formData?.secondaryColor || "#84038e"}
                  onChange={(color) => handleUpdate({ secondaryColor: color })}
                  disabled={!canManage}
                />
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <SectionDivider />

        {/* Hero Section */}
        <CollapsibleSection
          id="hero"
          title={t("careerPage.sections.hero")}
          description={t("careerPage.sections.heroDescription")}
          defaultExpanded
        >
          <div className="space-y-6">
            {/* Logo Settings */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-900">
                {t("careerPage.hero.logoSettings")}
              </h4>

              {/* Logo Position */}
              <div className="space-y-2">
                <label className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                  {t("careerPage.branding.logoPosition")}
                  <HelpTooltip content={t("careerPage.help.hero.logoPosition")} />
                </label>
                <p className="text-xs text-gray-500">
                  {t("careerPage.branding.logoPositionDescription")}
                </p>
                <div className="flex gap-2">
                  {[
                    { value: "top", label: t("careerPage.branding.logoTop"), icon: "↑" },
                    { value: "center", label: t("careerPage.branding.logoCenter"), icon: "●" },
                    { value: "hidden", label: t("careerPage.branding.logoHidden"), icon: "✕" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleUpdate({ heroLogoPosition: option.value })}
                      disabled={!canManage}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none",
                        (formData?.heroLogoPosition || "top") === option.value
                          ? "border-purple-600 bg-purple-50 text-purple-700"
                          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
                        !canManage && "cursor-not-allowed opacity-50"
                      )}
                    >
                      <span>{option.icon}</span>
                      <span>{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Logo Size */}
              <div className="space-y-2">
                <label className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                  {t("careerPage.branding.logoSize")}
                  <HelpTooltip content={t("careerPage.help.hero.logoSize")} />
                </label>
                <div className="flex gap-2">
                  {[
                    { value: "small", label: t("careerPage.branding.logoSmall") },
                    { value: "medium", label: t("careerPage.branding.logoMedium") },
                    { value: "large", label: t("careerPage.branding.logoLarge") },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleUpdate({ heroLogoSize: option.value })}
                      disabled={!canManage || (formData?.heroLogoPosition || "top") === "hidden"}
                      className={cn(
                        "flex flex-1 items-center justify-center rounded-sm border px-3 py-2 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none",
                        (formData?.heroLogoSize || "medium") === option.value
                          ? "border-purple-600 bg-purple-50 text-purple-700"
                          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
                        (!canManage || (formData?.heroLogoPosition || "top") === "hidden") &&
                          "cursor-not-allowed opacity-50"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Background Settings */}
            <div className="space-y-4 border-t border-gray-100 pt-6">
              <h4 className="text-sm font-medium text-gray-900">
                {t("careerPage.hero.backgroundSettings")}
              </h4>

              {/* Show Hero Background Toggle */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="heroShowBackground"
                  checked={formData?.heroShowBackground ?? true}
                  onChange={(e) => handleUpdate({ heroShowBackground: e.target.checked })}
                  disabled={!canManage}
                  className="h-4 w-4 rounded-sm border-gray-300 text-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
                />
                <label
                  htmlFor="heroShowBackground"
                  className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-gray-700"
                >
                  {t("careerPage.branding.showHeroBackground")}
                  <HelpTooltip content={t("careerPage.help.hero.showBackground")} />
                </label>
              </div>

              {/* Hero Background - only show if enabled */}
              {(formData?.heroShowBackground ?? true) && (
                <>
                  <div>
                    <p className="mb-3 text-xs text-gray-500">
                      {t("careerPage.branding.heroBackgroundDescription")}
                    </p>
                    <HeroImageUpload
                      currentImageUrl={formData?.heroImageUrl}
                      overlayColor={formData?.heroOverlayColor || "#000000"}
                      overlayOpacity={formData?.heroOverlayOpacity ?? 0.5}
                      onUpload={handleHeroImageUpload}
                      onDelete={handleHeroImageDelete}
                      onUrlChange={(url) => handleUpdate({ heroImageUrl: url })}
                      disabled={!canManage}
                    />
                  </div>

                  {/* Overlay Color */}
                  <ColorPickerField
                    label={t("careerPage.branding.overlayColor")}
                    description={t("careerPage.branding.overlayColorDescription")}
                    value={formData?.heroOverlayColor || "#000000"}
                    onChange={(color) => handleUpdate({ heroOverlayColor: color })}
                    disabled={!canManage}
                  />

                  {/* Overlay Opacity */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                        {t("careerPage.branding.overlayOpacity")}
                        <HelpTooltip content={t("careerPage.help.hero.overlayOpacity")} />
                      </label>
                      <span className="text-sm font-medium text-purple-600">
                        {Math.round((formData?.heroOverlayOpacity ?? 0.5) * 100)}%
                      </span>
                    </div>
                    <p className="mt-0.5 mb-2 text-xs text-gray-500">
                      {t("careerPage.branding.overlayOpacityDescription")}
                    </p>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={formData?.heroOverlayOpacity ?? 0.5}
                      onChange={(e) =>
                        handleUpdate({ heroOverlayOpacity: parseFloat(e.target.value) })
                      }
                      disabled={!canManage}
                      className="h-2 w-full cursor-pointer appearance-none rounded-sm bg-gray-200 accent-purple-600"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Content Settings */}
            <div className="space-y-4 border-t border-gray-100 pt-6">
              <h4 className="text-sm font-medium text-gray-900">
                {t("careerPage.hero.contentSettings")}
              </h4>

              {/* Headline */}
              <div className="space-y-2">
                <label className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                  {t("careerPage.hero.headline")}
                  <HelpTooltip content={t("careerPage.help.hero.headline")} />
                </label>
                <input
                  type="text"
                  value={formData?.heroHeadline || ""}
                  onChange={(e) => handleUpdate({ heroHeadline: e.target.value })}
                  disabled={!canManage}
                  placeholder={t("careerPage.hero.headlinePlaceholder")}
                  className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              {/* Subheadline */}
              <div className="space-y-2">
                <label className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                  {t("careerPage.hero.subheadline")}
                  <HelpTooltip content={t("careerPage.help.hero.subheadline")} />
                </label>
                <input
                  type="text"
                  value={formData?.heroSubheadline || ""}
                  onChange={(e) => handleUpdate({ heroSubheadline: e.target.value })}
                  disabled={!canManage}
                  placeholder={t("careerPage.hero.subheadlinePlaceholder")}
                  className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <SectionDivider />

        {/* About Section */}
        <CollapsibleSection
          id="about"
          title={t("careerPage.sections.about")}
          description={t("careerPage.sections.aboutDescription")}
          defaultExpanded={false}
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                {t("careerPage.about.title")}
                <HelpTooltip content={t("careerPage.help.about.title")} />
              </label>
              <input
                type="text"
                value={formData?.aboutTitle || ""}
                onChange={(e) => handleUpdate({ aboutTitle: e.target.value })}
                disabled={!canManage}
                placeholder={t("careerPage.about.titlePlaceholder")}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                {t("careerPage.about.content")}
                <HelpTooltip content={t("careerPage.help.about.content")} />
              </label>
              <RichTextEditor
                value={formData?.aboutContent || ""}
                onChange={(html) => handleUpdate({ aboutContent: html })}
                disabled={!canManage}
                placeholder={t("careerPage.about.contentPlaceholder")}
                minHeight="200px"
              />
            </div>
          </div>
        </CollapsibleSection>

        <SectionDivider />

        {/* Perks Section */}
        <CollapsibleSection
          id="perks"
          title={t("careerPage.sections.perks")}
          description={t("careerPage.sections.perksDescription")}
          defaultExpanded={false}
        >
          <PerksSection
            perks={formData?.perks || []}
            onAdd={handleAddPerk}
            onUpdate={handleUpdatePerk}
            onDelete={handleDeletePerk}
            onReorder={handleReorderPerks}
            disabled={!canManage}
            inline
          />
        </CollapsibleSection>

        <SectionDivider />

        {/* Jobs Section */}
        <CollapsibleSection
          id="jobs"
          title={t("careerPage.sections.jobs")}
          description={t("careerPage.sections.jobsDescription")}
          defaultExpanded={false}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="jobsShowSearch"
                checked={formData?.jobsShowSearch ?? false}
                onChange={(e) => handleUpdate({ jobsShowSearch: e.target.checked })}
                disabled={!canManage}
                className="h-4 w-4 rounded-sm border-gray-300 text-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
              />
              <label
                htmlFor="jobsShowSearch"
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-gray-700"
              >
                {t("careerPage.jobs.showSearch")}
                <HelpTooltip content={t("careerPage.help.jobs.showSearch")} />
              </label>
            </div>
            <p className="text-xs text-gray-500">{t("careerPage.help.jobs.note")}</p>
          </div>
        </CollapsibleSection>

        <SectionDivider />

        {/* Social Links Section */}
        <CollapsibleSection
          id="social"
          title={t("careerPage.sections.social")}
          description={t("careerPage.sections.socialDescription")}
          defaultExpanded={false}
        >
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                key: "website",
                label: t("careerPage.social.website"),
                placeholder: t("careerPage.social.websitePlaceholder"),
                help: t("careerPage.help.social.website"),
              },
              {
                key: "linkedin",
                label: t("careerPage.social.linkedin"),
                placeholder: t("careerPage.social.linkedinPlaceholder"),
                help: t("careerPage.help.social.linkedin"),
              },
              {
                key: "twitter",
                label: t("careerPage.social.twitter"),
                placeholder: t("careerPage.social.twitterPlaceholder"),
                help: t("careerPage.help.social.twitter"),
              },
              {
                key: "facebook",
                label: t("careerPage.social.facebook"),
                placeholder: t("careerPage.social.facebookPlaceholder"),
                help: t("careerPage.help.social.facebook"),
              },
              {
                key: "instagram",
                label: t("careerPage.social.instagram"),
                placeholder: t("careerPage.social.instagramPlaceholder"),
                help: t("careerPage.help.social.instagram"),
              },
              {
                key: "glassdoor",
                label: t("careerPage.social.glassdoor"),
                placeholder: t("careerPage.social.glassdoorPlaceholder"),
                help: t("careerPage.help.social.glassdoor"),
              },
            ].map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <SocialIcon name={field.key} className="h-4 w-4 text-gray-400" />
                  {field.label}
                  <HelpTooltip content={field.help} />
                </label>
                <input
                  type="text"
                  value={
                    (formData?.socialLinks as Record<string, string | undefined>)?.[field.key] || ""
                  }
                  onChange={(e) =>
                    handleUpdate({
                      socialLinks: {
                        ...formData?.socialLinks,
                        [field.key]: e.target.value || undefined,
                      },
                    })
                  }
                  disabled={!canManage}
                  placeholder={field.placeholder}
                  className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            ))}
          </div>
        </CollapsibleSection>

        <SectionDivider />

        {/* Analytics Section */}
        <CollapsibleSection
          id="analytics"
          title={t("careerPage.sections.analytics")}
          description={t("careerPage.sections.analyticsDescription")}
          defaultExpanded={false}
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                {t("careerPage.analytics.gaTrackingId")}
                <HelpTooltip content={t("careerPage.help.analytics.gaTrackingId")} />
              </label>
              <input
                type="text"
                value={formData?.gaTrackingId || ""}
                onChange={(e) => handleUpdate({ gaTrackingId: e.target.value })}
                disabled={!canManage}
                placeholder={t("careerPage.analytics.gaTrackingIdPlaceholder")}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                {t("careerPage.analytics.customHeadCode")}
                <HelpTooltip content={t("careerPage.help.analytics.customHeadCode")} />
              </label>
              <textarea
                value={formData?.customHeadCode || ""}
                onChange={(e) => handleUpdate({ customHeadCode: e.target.value })}
                disabled={!canManage}
                rows={3}
                placeholder={t("careerPage.analytics.customHeadCodePlaceholder")}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 font-mono text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                {t("careerPage.analytics.customBodyCode")}
                <HelpTooltip content={t("careerPage.help.analytics.customBodyCode")} />
              </label>
              <textarea
                value={formData?.customBodyCode || ""}
                onChange={(e) => handleUpdate({ customBodyCode: e.target.value })}
                disabled={!canManage}
                rows={3}
                placeholder={t("careerPage.analytics.customBodyCodePlaceholder")}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 font-mono text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>
        </CollapsibleSection>

        <SectionDivider />

        {/* Widget Section */}
        <CollapsibleSection
          id="widget"
          title={t("careerPage.sections.widget")}
          description={t("careerPage.sections.widgetDescription")}
          defaultExpanded={false}
        >
          <WidgetSection
            organizationSlug={currentOrganization.slug}
            primaryColor={formData?.primaryColor}
            inline
          />
        </CollapsibleSection>
      </CareerPageFormTemplate>
    </div>
  )
}

export function CareerPageClient() {
  return (
    <Suspense fallback={null}>
      <CareerPageContent />
    </Suspense>
  )
}
