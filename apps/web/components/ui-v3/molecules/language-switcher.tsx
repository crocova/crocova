"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"

import { locales, type Locale } from "@/i18n/config"
import { setLocaleCookie } from "@/lib/cookies"
import { setLocalePreference } from "@/lib/user-preferences"

import { Button } from "../atoms/button"
import { Dropdown, type DropdownOption } from "../atoms/dropdown"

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

interface LanguageSwitcherProps {
  readonly variant?: "light" | "dark"
}

function DarkLanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const params = useParams()
  const currentLocale = params.locale as Locale
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleLocaleChange = (newLocale: string) => {
    setLocalePreference(newLocale)
    setLocaleCookie(newLocale)
    const newPathname = pathname.replace(`/${currentLocale}`, `/${newLocale}`)
    const queryString = searchParams.toString()
    const newUrl = queryString ? `${newPathname}?${queryString}` : newPathname
    router.push(newUrl)
    setIsOpen(false)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={dropdownRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-8 items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2 text-sm font-normal text-white hover:bg-white/15"
      >
        <Image
          src={localeFlags[currentLocale]}
          alt={currentLocale}
          width={20}
          height={15}
          className="rounded-sm"
        />
        <span>{localeLabels[currentLocale]}</span>
        <svg
          className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </Button>

      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 absolute right-0 z-50 mt-1 min-w-[100px] origin-top-right rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          {locales.map((locale) => (
            <Button
              key={locale}
              variant="ghost"
              size="sm"
              onClick={() => handleLocaleChange(locale)}
              className={`flex h-auto w-full items-center justify-start gap-2 rounded-none px-3 py-1.5 text-left text-sm font-normal ${
                locale === currentLocale
                  ? "bg-purple-50 font-medium text-purple-700"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Image
                src={localeFlags[locale]}
                alt={locale}
                width={20}
                height={15}
                className="rounded-sm"
              />
              <span>{localeLabels[locale]}</span>
              {locale === currentLocale && (
                <svg
                  className="ml-auto h-4 w-4 text-purple-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

function LanguageSwitcherInner({ variant = "light" }: LanguageSwitcherProps) {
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

  if (variant === "dark") {
    return <DarkLanguageSwitcher />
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

export function LanguageSwitcher({ variant = "light" }: LanguageSwitcherProps = {}) {
  return (
    <Suspense fallback={<div className="h-10 min-w-[100px] animate-pulse rounded bg-gray-100" />}>
      <LanguageSwitcherInner variant={variant} />
    </Suspense>
  )
}
