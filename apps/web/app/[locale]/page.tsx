"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { DemoFormData } from "@/components/ui-v3/organisms/demo-form"
import { HomePage } from "@/components/ui-v3/templates/home-page"
import { useTranslations } from "@/lib/i18n"

export default function Home() {
  const t = useTranslations()
  const params = useParams()
  const router = useRouter()
  const locale = params.locale as string
  const [isLoading, setIsLoading] = useState(false)

  const handleDemoSubmit = async (data: DemoFormData) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Log the form data (in production, send to your backend)
    console.log("Demo request submitted:", data)

    // Redirect to success page
    router.push(`/${locale}/demo/success`)
    setIsLoading(false)
  }

  // Problems data
  const problems = [
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: t("home.problems.time.title"),
      description: t("home.problems.time.description"),
    },
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      ),
      title: t("home.problems.talent.title"),
      description: t("home.problems.talent.description"),
    },
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: t("home.problems.cost.title"),
      description: t("home.problems.cost.description"),
    },
  ]

  // Solutions data
  const solutions = [
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      title: t("home.solutions.screening.title"),
      description: t("home.solutions.screening.description"),
    },
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
      ),
      title: t("home.solutions.interviews.title"),
      description: t("home.solutions.interviews.description"),
    },
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: t("home.solutions.bias.title"),
      description: t("home.solutions.bias.description"),
    },
    {
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      ),
      title: t("home.solutions.speed.title"),
      description: t("home.solutions.speed.description"),
    },
  ]

  // Stats data
  const stats = [
    {
      value: t("home.stats.faster.value"),
      label: t("home.stats.faster.label"),
    },
    {
      value: t("home.stats.candidates.value"),
      label: t("home.stats.candidates.label"),
    },
    {
      value: t("home.stats.success.value"),
      label: t("home.stats.success.label"),
    },
  ]

  return (
    <HomePage
      heroTitle={
        <>
          {t("home.hero.title1")}
          <br />
          <span className="text-[#a800b7]">{t("home.hero.title2")}</span>
        </>
      }
      heroDescription={t("home.hero.description")}
      heroBadges={t("home.hero.badges")}
      heroFormTitle={t("demo.request.title")}
      heroFormSubtitle={t("demo.request.subtitle")}
      problemsTitle={t("home.problems.title")}
      problems={problems}
      solutionsTitle={t("home.solutions.title")}
      solutionsSubtitle={t("home.solutions.subtitle")}
      solutions={solutions}
      statsTitle={t("home.stats.title")}
      stats={stats}
      ctaTitle={
        <>
          {t("home.cta.title1")}
          <br />
          <span className="text-[#a800b7]">{t("home.cta.title2")}</span>
        </>
      }
      ctaDescription={t("home.cta.description")}
      ctaButtonText={t("home.cta.button")}
      ctaButtonLink={`/${locale}/demo`}
      ctaSubtext={t("home.cta.subtext")}
      onDemoSubmit={handleDemoSubmit}
      isLoading={isLoading}
    />
  )
}
