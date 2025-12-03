"use client"

import { Suspense } from "react"
import { useParams, useSearchParams } from "next/navigation"

import { SignInPage } from "@/components/ui-v3/templates/signin-page"
import { useTranslations } from "@/lib/i18n"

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

function LoadingFallback() {
  return <div className="flex min-h-screen items-center justify-center" aria-busy="true" />
}

export default function SignIn() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SignInContent />
    </Suspense>
  )
}
