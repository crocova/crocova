"use client"

import { usePathname, useRouter } from "next/navigation"
import { locales, localeNames, type Locale } from "@/i18n/config"
import { useParams } from "next/navigation"
import { Dropdown, type DropdownOption } from "./dropdown"

const localeFlags: Record<Locale, string> = {
  en: "🇺🇸",
  es: "🇪🇸",
}

export function LanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const params = useParams()
  const currentLocale = params.locale as Locale

  const handleLocaleChange = (newLocale: string) => {
    // Replace the locale in the pathname
    const newPathname = pathname.replace(`/${currentLocale}`, `/${newLocale}`)
    router.push(newPathname)
  }

  const options: DropdownOption[] = locales.map((locale) => ({
    value: locale,
    label: localeNames[locale],
    icon: <span className="text-xl">{localeFlags[locale]}</span>,
  }))

  return (
    <Dropdown
      options={options}
      value={currentLocale}
      onChange={handleLocaleChange}
      className="w-auto"
    />
  )
}
