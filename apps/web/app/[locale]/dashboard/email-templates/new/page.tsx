"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { EmailTemplatePickerTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useEmailTemplatePickerPreference } from "@/hooks/use-email-template-picker-preference"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplatePickerTemplate as PickerTemplate } from "@/types/email-template-picker"

export default function NewEmailTemplatePickerPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()

  // Template picker preference (skip option)
  const { shouldSkipPicker, setSkipPreference, setLastUsedTemplate, lastUsedTemplateId, isLoaded } =
    useEmailTemplatePickerPreference()

  // Animation states
  const [isExiting, setIsExiting] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  // Redirect to editor if user has "skip picker" preference
  useEffect(() => {
    if (isLoaded && shouldSkipPicker) {
      const templateParam = lastUsedTemplateId || "blank"
      router.replace(`/${locale}/dashboard/email-templates/new/editor?template=${templateParam}`)
    }
  }, [isLoaded, shouldSkipPicker, lastUsedTemplateId, router, locale])

  // Entry animation
  useEffect(() => {
    if (!shouldSkipPicker) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true)
        })
      })
    }
  }, [shouldSkipPicker])

  // Template selection handler
  const handleTemplateSelect = useCallback(
    (template: PickerTemplate | null) => {
      // Start exit animation
      setIsExiting(true)

      // Save template preference
      if (template) {
        setLastUsedTemplate(template.id)
      } else {
        setLastUsedTemplate(null)
      }

      // Navigate to editor after animation
      const templateParam = template ? template.id : "blank"
      setTimeout(() => {
        router.push(`/${locale}/dashboard/email-templates/new/editor?template=${templateParam}`)
      }, 300)
    },
    [setLastUsedTemplate, router, locale]
  )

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

  // Don't render if we're redirecting due to skip preference
  if (isLoaded && shouldSkipPicker) {
    return null
  }

  return (
    <div
      className={cn(
        "transition-all duration-300 ease-out",
        isExiting && "pointer-events-none scale-[0.98] opacity-0",
        !isExiting && (isVisible ? "scale-100 opacity-100" : "scale-[0.98] opacity-0")
      )}
    >
      <EmailTemplatePickerTemplate
        onSelect={handleTemplateSelect}
        onSkipPreferenceChange={setSkipPreference}
        skipPreference={shouldSkipPicker}
      />
    </div>
  )
}
