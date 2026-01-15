"use client"

import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Link } from "../../atoms/link"
import { Footer } from "../../atoms/semantic"

interface JobPageFooterProps {
  readonly className?: string
}

interface RecaptchaNoticeProps {
  readonly text: string
  readonly privacyLabel: string
  readonly termsLabel: string
}

function RecaptchaNotice({ text, privacyLabel, termsLabel }: RecaptchaNoticeProps) {
  const googlePrivacyUrl = "https://policies.google.com/privacy"
  const googleTermsUrl = "https://policies.google.com/terms"

  const parts = text.split(/(\{privacyPolicy\}|\{termsOfService\})/)

  return (
    <>
      {parts.map((part, index) => {
        if (part === "{privacyPolicy}") {
          return (
            <Link
              key={`part-${index}`}
              href={googlePrivacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 underline hover:text-gray-600"
            >
              {privacyLabel}
            </Link>
          )
        }
        if (part === "{termsOfService}") {
          return (
            <Link
              key={`part-${index}`}
              href={googleTermsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 underline hover:text-gray-600"
            >
              {termsLabel}
            </Link>
          )
        }
        return <span key={`part-${index}`}>{part}</span>
      })}
    </>
  )
}

export function JobPageFooter({ className }: JobPageFooterProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  return (
    <Footer className={cn("bg-white pt-6 pb-8", className)}>
      <div className="mx-auto max-w-4xl px-4 md:px-6">
        {/* reCAPTCHA Notice - part of form area, not footer */}
        <p className="font-secondary mb-6 text-center text-xs text-gray-400">
          <RecaptchaNotice
            text={t("jobPageFooter.recaptchaNotice")}
            privacyLabel={t("jobPageFooter.privacyPolicy")}
            termsLabel={t("jobPageFooter.termsOfService")}
          />
        </p>

        {/* Footer Links - separated by border */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-6 sm:flex-row">
          {/* Powered by Crocova */}
          <div className="font-secondary flex items-center gap-1 text-sm text-gray-400">
            <span>{t("jobPageFooter.poweredBy")}</span>
            <Link
              href="https://crocova.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-gray-500 hover:text-gray-700"
            >
              Crocova
            </Link>
          </div>

          {/* Legal Links */}
          <div className="font-secondary flex items-center gap-4 text-sm">
            <Link
              href={`/${locale}/privacy`}
              className="text-gray-400 transition-colors hover:text-gray-600"
            >
              {t("jobPageFooter.privacyPolicy")}
            </Link>
            <Link
              href={`/${locale}/terms`}
              className="text-gray-400 transition-colors hover:text-gray-600"
            >
              {t("jobPageFooter.termsOfService")}
            </Link>
          </div>
        </div>
      </div>
    </Footer>
  )
}
