"use client"

import Image from "next/image"

import { localeNames, locales, type Locale } from "@/i18n/config"
import { useTranslations } from "@/lib/i18n"

import { Avatar } from "../atoms/avatar"
import { Heading } from "../atoms/heading"
import { Label } from "../atoms/label"
import { CardContainer } from "../molecules/card-container"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { PageHeader } from "../molecules/page-header"

interface AccountTemplateProps {
  // User data
  readonly userName: string | null
  readonly userEmail: string
  readonly userImage: string | null

  // Locale state
  readonly currentLocale: Locale

  // Loading state
  readonly isLoading?: boolean

  // Handlers
  readonly onLocaleChange: (locale: string) => void
}

const localeFlags: Record<Locale, string> = {
  en: "/flags/en.svg",
  es: "/flags/es.svg",
  "pt-BR": "/flags/br.svg",
}

export function AccountTemplate({
  userName,
  userEmail,
  userImage,
  currentLocale,
  isLoading = false,
  onLocaleChange,
}: AccountTemplateProps) {
  const t = useTranslations()

  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <LoadingSkeleton variant="card" count={2} />
      </div>
    )
  }

  return (
    <div className="p-8">
      <PageHeader title={t("account.title")} subtitle={t("account.subtitle")} />

      <div className="max-w-2xl space-y-6">
        {/* Profile Section */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            {t("account.profile")}
          </Heading>

          <div className="mt-6 flex items-center gap-4">
            <Avatar src={userImage} fallback={userName?.[0] || userEmail[0]} size="lg" />
            <div>
              <p className="text-lg font-medium text-gray-900">{userName || t("account.noName")}</p>
              <p className="text-sm text-gray-500">{userEmail}</p>
            </div>
          </div>
        </CardContainer>

        {/* Language Section */}
        <CardContainer padding="md" shadow="sm">
          <Heading level={2} size="md">
            {t("account.language")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("account.languageDescription")}</p>

          <div className="mt-6 space-y-2">
            {locales.map((locale) => (
              <Label
                key={locale}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                  currentLocale === locale
                    ? "border-purple-600 bg-purple-50"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                {/* eslint-disable-next-line crocova/no-html-in-compositions -- Radio input has no atomic equivalent */}
                <input
                  type="radio"
                  name="language"
                  value={locale}
                  checked={currentLocale === locale}
                  onChange={() => onLocaleChange(locale)}
                  className="h-4 w-4 border-gray-300 text-purple-600 focus:ring-purple-600"
                />
                <Image
                  src={localeFlags[locale]}
                  alt={localeNames[locale]}
                  width={24}
                  height={18}
                  className="rounded-sm"
                />
                <span
                  className={`font-medium ${currentLocale === locale ? "text-purple-700" : "text-gray-700"}`}
                >
                  {localeNames[locale]}
                </span>
              </Label>
            ))}
          </div>
        </CardContainer>
      </div>
    </div>
  )
}
