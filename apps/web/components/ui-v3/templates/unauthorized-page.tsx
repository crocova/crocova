"use client"

import Link from "next/link"

import { Button } from "../atoms/button"
import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"

interface UnauthorizedPageProps {
  translations: {
    title: string
    message: string
    backToHome: string
  }
  locale: string
}

export function UnauthorizedPage({ translations, locale }: UnauthorizedPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <CardContainer className="w-full max-w-md">
        <div className="flex flex-col items-center space-y-6 text-center">
          <Logo size="lg" />

          <div className="space-y-2">
            <h1 className="font-primary text-2xl font-bold text-red-600">{translations.title}</h1>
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
