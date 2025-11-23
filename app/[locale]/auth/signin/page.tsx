"use client"

import { SignInPage } from "@/components/ui-v3/templates/signin-page"
import { useTranslations } from "@/lib/i18n"
import { useParams, useSearchParams } from "next/navigation"
import { Suspense } from "react"

function SignInContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const locale = params?.locale as string
  const t = useTranslations()

  const callbackUrl = searchParams?.get("callbackUrl") || `/${locale}/dashboard`

  return (
    <SignInPage
      title={t("auth.signin.title")}
      subtitle={t("auth.signin.subtitle")}
      callbackUrl={callbackUrl}
      locale={locale}
    />
  )
}

export default function SignIn() {
  return (
    <Suspense
      fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}
    >
      <SignInContent />
    </Suspense>
  )
}
