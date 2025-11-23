"use client"

import Image from "next/image"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { locales, type Locale } from "@/i18n/config"
import { useParams } from "next/navigation"
import { Dropdown, type DropdownOption } from "./dropdown"
import { setLocalePreference } from "@/lib/user-preferences"
import { setLocaleCookie } from "@/lib/cookies"
import { Suspense } from "react"

const localeLabels: Record<Locale, string> = {
  en: "EN",
  es: "ES",
  "pt-BR": "BR",
}

const localeFlags: Record<Locale, string> = {
  en: "/flags/en.svg",
  es: "/flags/es.svg",
  "pt-BR": "/flags/br.svg",
}

function LanguageSwitcherInner() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const params = useParams()
  const currentLocale = params.locale as Locale

  const handleLocaleChange = (newLocale: string) => {
    // Save locale preference to localStorage and cookie
    setLocalePreference(newLocale)
    setLocaleCookie(newLocale)

    // Replace the locale in the pathname
    const newPathname = pathname.replace(`/${currentLocale}`, `/${newLocale}`)

    // Preserve query parameters (e.g., ?error=NoInvitation)
    const queryString = searchParams.toString()
    const newUrl = queryString ? `${newPathname}?${queryString}` : newPathname

    router.push(newUrl)
  }

  const options: DropdownOption[] = locales.map((locale) => ({
    value: locale,
    label: localeLabels[locale],
    icon: (
      <Image src={localeFlags[locale]} alt={locale} width={20} height={15} className="rounded-sm" />
    ),
  }))

  return (
    <Dropdown
      options={options}
      value={currentLocale}
      onChange={handleLocaleChange}
      className="min-w-[100px]"
    />
  )
}

export function LanguageSwitcher() {
  return (
    <Suspense fallback={<div className="h-10 min-w-[100px] animate-pulse rounded bg-gray-100" />}>
      <LanguageSwitcherInner />
    </Suspense>
  )
}
