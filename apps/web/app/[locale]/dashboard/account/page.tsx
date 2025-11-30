"use client"

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"

import { AccountTemplate } from "@/components/ui-v3/templates/account-template"
import { useAuth } from "@/contexts/auth"
import type { Locale } from "@/i18n/config"
import { setLocaleCookie } from "@/lib/cookies"
import { setLocalePreference } from "@/lib/user-preferences"

export default function AccountPage() {
  const { user, isLoading } = useAuth()
  const params = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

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

  return (
    <AccountTemplate
      userName={user?.name ?? null}
      userEmail={user?.email ?? ""}
      userImage={user?.image ?? null}
      currentLocale={currentLocale}
      isLoading={isLoading || !user}
      onLocaleChange={handleLocaleChange}
    />
  )
}
