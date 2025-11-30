"use client"

import { SignInButton } from "@/components/auth/sign-in-button"

import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"
import { PageHeader } from "../organisms/page-header"

interface SignInPageProps {
  title: string
  subtitle: string
  callbackUrl?: string
  locale?: string
}

export function SignInPage({ title, subtitle, callbackUrl, locale }: SignInPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <PageHeader />
      <div className="flex flex-1 items-center justify-center px-4">
        <CardContainer className="w-full max-w-md">
          <div className="flex flex-col items-center space-y-6 text-center">
            <Logo size="lg" />
            <div className="space-y-2">
              <h1 className="font-primary text-2xl font-bold text-gray-900">{title}</h1>
              <p className="font-secondary text-sm text-gray-600">{subtitle}</p>
            </div>
            <SignInButton callbackUrl={callbackUrl} locale={locale} className="w-full" />
          </div>
        </CardContainer>
      </div>
    </div>
  )
}
