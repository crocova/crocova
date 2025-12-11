"use client"

import { SignInButton } from "@/components/auth/sign-in-button"

import { Heading } from "../atoms/heading"
import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"
import { PageHeader } from "../organisms/page-header"

interface SignInPageProps {
  readonly title: string
  readonly subtitle: string
  readonly callbackUrl?: string
  readonly locale?: string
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
              <Heading level={1} size="xl">
                {title}
              </Heading>
              <p className="font-secondary text-sm text-gray-600">{subtitle}</p>
            </div>
            <SignInButton callbackUrl={callbackUrl} locale={locale} className="w-full" />
          </div>
        </CardContainer>
      </div>
    </div>
  )
}
