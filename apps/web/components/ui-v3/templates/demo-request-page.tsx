"use client"

import * as React from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { Main } from "@/components/ui-v3/atoms/semantic"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { DemoForm, type DemoFormData } from "@/components/ui-v3/organisms/demo-form"
import { PageHeader } from "@/components/ui-v3/organisms/page-header"
import { useTranslations } from "@/lib/i18n"

// Re-export type for consumers
export type { DemoFormData }

interface DemoRequestPageProps {
  readonly onSubmit?: (data: DemoFormData) => Promise<void>
}

export function DemoRequestPage({ onSubmit }: DemoRequestPageProps) {
  const [isLoading, setIsLoading] = React.useState(false)
  const t = useTranslations()

  const handleSubmit = async (data: DemoFormData) => {
    setIsLoading(true)
    try {
      await onSubmit?.(data)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50/40 to-white">
      <PageHeader />

      {/* Main Content */}
      <Main className="mx-auto max-w-4xl px-8 py-16 lg:py-24">
        <div className="mb-12 text-center">
          <Heading level={1} size="3xl" className="mb-4 lg:text-5xl">
            {t("demo.request.title")}
          </Heading>
          <p className="font-secondary mx-auto max-w-2xl text-xl text-gray-600">
            {t("demo.request.subtitle")}
          </p>
        </div>

        {/* Form Card */}
        <CardContainer padding="lg" shadow="xl">
          <DemoForm onSubmit={handleSubmit} isLoading={isLoading} />
        </CardContainer>

        {/* Trust Indicators */}
        <div className="mt-12 text-center">
          <div className="font-secondary flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>{t("demo.request.badges.noCard")}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>{t("demo.request.badges.trial")}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>{t("demo.request.badges.setup")}</span>
            </div>
          </div>
        </div>
      </Main>
    </div>
  )
}
