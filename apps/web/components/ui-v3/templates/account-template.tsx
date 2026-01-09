"use client"

import Image from "next/image"

import { localeNames, locales, type Locale } from "@/i18n/config"
import { useTranslations } from "@/lib/i18n"
import type { TimezoneDto } from "@/types/timezone"

import { Avatar } from "../atoms/avatar"
import { Heading } from "../atoms/heading"
import { GlobeIcon } from "../atoms/icons"
import { Label } from "../atoms/label"
import { CardContainer } from "../molecules/card-container"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { PageHeader } from "../molecules/page-header"
import { TimezoneSelector } from "../molecules/timezone-selector"

interface AccountTemplateProps {
  // User data
  readonly userName: string | null
  readonly userEmail: string
  readonly userImage: string | null
  readonly userTimezone: TimezoneDto | null
  readonly userTimezoneId: string | null

  // Locale state
  readonly currentLocale: Locale

  // Loading state
  readonly isLoading?: boolean
  readonly isUpdatingTimezone?: boolean

  // Handlers
  readonly onLocaleChange: (locale: string) => void
  readonly onTimezoneChange: (timezoneId: string, timezone: TimezoneDto) => void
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
  userTimezone: _userTimezone,
  userTimezoneId,
  currentLocale,
  isLoading = false,
  isUpdatingTimezone = false,
  onLocaleChange,
  onTimezoneChange,
}: AccountTemplateProps) {
  const t = useTranslations()

  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <LoadingSkeleton variant="card" count={3} />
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

        {/* Timezone Section */}
        <CardContainer padding="md" shadow="sm">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100">
              <GlobeIcon size="sm" className="text-purple-600" />
            </div>
            <div className="flex-1">
              <Heading level={2} size="md">
                {t("account.timezone")}
              </Heading>
              <p className="mt-1 text-sm text-gray-500">{t("account.timezoneDescription")}</p>
            </div>
          </div>

          <div className="mt-6">
            <TimezoneSelector
              value={userTimezoneId}
              onChange={onTimezoneChange}
              disabled={isUpdatingTimezone}
              size="md"
              placeholder={t("account.searchTimezone")}
            />

            {isUpdatingTimezone && (
              <p className="mt-2 animate-pulse text-sm text-gray-500">{t("common.saving")}...</p>
            )}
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
