"use client"

import { useTranslations } from "@/lib/i18n"

import { Footer } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"

export function PageFooter() {
  const t = useTranslations()

  return (
    <Footer className="bg-gray-900 py-16 text-white">
      <div className="mx-auto max-w-7xl px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <BrandIdentity size="md" theme="dark" />
          <p className="font-secondary text-gray-400">{t("common.copyright")}</p>
        </div>
      </div>
    </Footer>
  )
}
