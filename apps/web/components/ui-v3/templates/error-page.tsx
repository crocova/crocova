"use client"

import Link from "next/link"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"
import { PageHeader } from "../organisms/page-header"

interface ErrorPageProps {
  readonly errorType: string
  readonly errorMessages: Record<string, string>
  readonly translations: {
    title: string
    backToSignIn: string
    backToHome: string
  }
  readonly locale: string
}

export function ErrorPage({ errorType, errorMessages, translations, locale }: ErrorPageProps) {
  const errorMessage = errorMessages[errorType] || "An unknown error occurred"

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <PageHeader />

      <div className="flex flex-1 items-center justify-center px-4">
        <CardContainer className="w-full max-w-md">
          <div className="flex flex-col items-center space-y-6 text-center">
            <Logo size="lg" />

            <div className="space-y-2">
              <Heading level={1} size="xl" className="text-red-600">
                {translations.title}
              </Heading>
              <p className="font-secondary text-sm text-gray-700">{errorMessage}</p>
            </div>

            <div className="flex w-full flex-col gap-3">
              <Link href={`/${locale}/auth/signin`} className="w-full">
                <Button className="w-full">{translations.backToSignIn}</Button>
              </Link>
              <Link href={`/${locale}`} className="w-full">
                <Button variant="ghost" className="w-full">
                  {translations.backToHome}
                </Button>
              </Link>
            </div>
          </div>
        </CardContainer>
      </div>
    </div>
  )
}
