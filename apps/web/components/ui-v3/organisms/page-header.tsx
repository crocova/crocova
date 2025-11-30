"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Header } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"
import { LanguageSwitcher } from "../molecules/language-switcher"

export function PageHeader() {
  const params = useParams()
  const locale = params?.locale as string
  const t = useTranslations()

  return (
    <Header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-8 py-2">
        <div className="flex items-center justify-between">
          <BrandIdentity size="sm" href={`/${locale}`} />
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Link href={`/${locale}/auth/signin`}>
              <Button size="sm">{t("common.signIn")}</Button>
            </Link>
          </div>
        </div>
      </div>
    </Header>
  )
}
