"use client"

import { useState } from "react"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"

import { AccountTemplate } from "@/components/ui-v3/templates/account-template"
import { useAuth } from "@/contexts/auth"
import { useNotification } from "@/hooks/use-notification"
import type { Locale } from "@/i18n/config"
import { apiClient } from "@/lib/api/client"
import { setLocaleCookie } from "@/lib/cookies"
import { useTranslations } from "@/lib/i18n"
import { setLocalePreference } from "@/lib/user-preferences"
import type { TimezoneDto } from "@/types/timezone"

export function AccountClient() {
  const { user, isLoading, refreshUser } = useAuth()
  const params = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const notify = useNotification()
  const t = useTranslations()

  const [isUpdatingTimezone, setIsUpdatingTimezone] = useState(false)

  const currentLocale = (params.locale as Locale) || "en"

  const handleLocaleChange = (newLocale: string) => {
    // Save locale preference to localStorage and cookie
    setLocalePreference(newLocale)
    setLocaleCookie(newLocale)

    // Replace the locale in the pathname
    const newPathname = pathname.replace(`/${currentLocale}`, `/${newLocale}`)

    // Preserve query parameters
    const queryString = searchParams.toString()
    const newUrl = queryString ? `${newPathname}?${queryString}` : newPathname

    router.push(newUrl)
  }

  const handleTimezoneChange = async (timezoneId: string, _timezone: TimezoneDto) => {
    setIsUpdatingTimezone(true)
    try {
      await apiClient.updateProfile({ timezoneId })
      await refreshUser()
      notify.success(t("account.timezoneUpdated"))
    } catch {
      notify.error(t("notifications.apiError"))
    } finally {
      setIsUpdatingTimezone(false)
    }
  }

  return (
    <AccountTemplate
      userName={user?.name ?? null}
      userEmail={user?.email ?? ""}
      userImage={user?.image ?? null}
      userTimezone={user?.timezone ?? null}
      userTimezoneId={user?.timezoneId ?? null}
      currentLocale={currentLocale}
      isLoading={isLoading || !user}
      isUpdatingTimezone={isUpdatingTimezone}
      onLocaleChange={handleLocaleChange}
      onTimezoneChange={handleTimezoneChange}
    />
  )
}
