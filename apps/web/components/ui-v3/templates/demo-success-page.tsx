"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui-v3/atoms/button"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { Logo } from "@/components/ui-v3/atoms/logo"
import { SuccessIcon } from "@/components/ui-v3/atoms/success-icon"
import { StepCard } from "@/components/ui-v3/molecules/step-card"
import { useTranslations } from "@/lib/i18n"

interface NextStep {
  stepNumber: number
  title: string
  description: string
}

interface DemoSuccessPageProps {
  readonly title?: string
  readonly subtitle?: string
  readonly message?: string
  readonly nextSteps?: NextStep[]
  readonly showNextSteps?: boolean
  readonly homeUrl?: string
}

export function DemoSuccessPage({
  title,
  subtitle,
  message,
  nextSteps,
  showNextSteps = true,
  homeUrl,
}: DemoSuccessPageProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  const defaultTitle = t("demo.success.title")
  const defaultSubtitle = t("demo.success.subtitle")
  const defaultMessage = t("demo.success.message")

  const DEFAULT_NEXT_STEPS: NextStep[] = [
    {
      stepNumber: 1,
      title: t("demo.success.nextSteps.step1.title"),
      description: t("demo.success.nextSteps.step1.description"),
    },
    {
      stepNumber: 2,
      title: t("demo.success.nextSteps.step2.title"),
      description: t("demo.success.nextSteps.step2.description"),
    },
    {
      stepNumber: 3,
      title: t("demo.success.nextSteps.step3.title"),
      description: t("demo.success.nextSteps.step3.description"),
    },
  ]

  const finalTitle = title || defaultTitle
  const finalSubtitle = subtitle || defaultSubtitle
  const finalMessage = message || defaultMessage
  const finalNextSteps = nextSteps || DEFAULT_NEXT_STEPS
  const finalHomeUrl = homeUrl || `/${locale}`
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-purple-50/40 to-white px-8">
      <div className="w-full max-w-2xl text-center">
        {/* Logo Section */}
        <div className="mb-8">
          <Logo size="lg" className="mx-auto mb-8" />
        </div>

        {/* Success Icon */}
        <div className="mb-8">
          <SuccessIcon size="md" />
        </div>

        {/* Title and Message */}
        <Heading level={1} size="3xl" className="mb-6 text-5xl lg:text-6xl">
          {finalTitle}
        </Heading>

        <p className="font-primary mb-4 text-2xl text-gray-600">{finalSubtitle}</p>

        <p className="font-secondary mx-auto mb-12 max-w-xl text-lg text-gray-500">
          {finalMessage}
        </p>

        {/* Call to Action */}
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href={finalHomeUrl}>
            <Button size="lg" className="px-12">
              {t("common.backToHome")}
            </Button>
          </Link>
        </div>

        {/* What's Next Section */}
        {showNextSteps && finalNextSteps.length > 0 && (
          <div className="mt-16 border-t border-gray-200 pt-12">
            <Heading level={2} size="xl" className="mb-8">
              {t("demo.success.nextSteps.title")}
            </Heading>

            <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-3">
              {finalNextSteps.map((step) => (
                <StepCard
                  key={step.stepNumber}
                  stepNumber={step.stepNumber}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
