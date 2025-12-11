"use client"

import Link from "next/link"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"

interface UnauthorizedPageProps {
  readonly translations: {
    title: string
    message: string
    backToHome: string
  }
  readonly locale: string
}

export function UnauthorizedPage({ translations, locale }: UnauthorizedPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <CardContainer className="w-full max-w-md">
        <div className="flex flex-col items-center space-y-6 text-center">
          <Logo size="lg" />

          <div className="space-y-2">
            <Heading level={1} size="xl" className="text-red-600">
              {translations.title}
            </Heading>
            <p className="font-secondary text-sm text-gray-700">{translations.message}</p>
          </div>

          <Link href={`/${locale}`} className="w-full">
            <Button variant="outline" className="w-full">
              {translations.backToHome}
            </Button>
          </Link>
        </div>
      </CardContainer>
    </div>
  )
}
