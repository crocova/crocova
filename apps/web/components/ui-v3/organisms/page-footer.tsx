"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

import { Footer } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"

export function PageFooter() {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  return (
    <Footer className="bg-gray-900 py-16 text-white">
      <div className="mx-auto max-w-7xl px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <BrandIdentity size="md" theme="dark" />
          <div className="flex flex-col items-center gap-4 md:flex-row md:gap-8">
            <div className="font-secondary flex gap-6 text-sm">
              <Link
                href={`/${locale}/terms`}
                className="text-gray-400 transition-colors hover:text-white"
              >
                {t("legal.footer.terms")}
              </Link>
              <Link
                href={`/${locale}/privacy`}
                className="text-gray-400 transition-colors hover:text-white"
              >
                {t("legal.footer.privacy")}
              </Link>
            </div>
            <p className="font-secondary text-gray-400">{t("common.copyright")}</p>
          </div>
        </div>
      </div>
    </Footer>
  )
}
