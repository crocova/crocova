"use client"

import { CTASection } from "@/components/ui-v3/organisms/cta-section"
import { type DemoFormData } from "@/components/ui-v3/organisms/demo-form"
import { HeroSection } from "@/components/ui-v3/organisms/hero-section"
import { PageFooter } from "@/components/ui-v3/organisms/page-footer"
import { PageHeader } from "@/components/ui-v3/organisms/page-header"
import { Problem, ProblemsSection } from "@/components/ui-v3/organisms/problems-section"
import { Solution, SolutionsSection } from "@/components/ui-v3/organisms/solutions-section"
import { Stat, StatsSection } from "@/components/ui-v3/organisms/stats-section"

// Re-export type for consumers
export type { DemoFormData }

interface HomePageProps {
  readonly heroTitle: React.ReactNode
  readonly heroDescription: string
  readonly heroBadges: string
  readonly heroFormTitle: string
  readonly heroFormSubtitle: string
  readonly problemsTitle: string
  readonly problems: Problem[]
  readonly solutionsTitle: string
  readonly solutionsSubtitle: string
  readonly solutions: Solution[]
  readonly statsTitle: string
  readonly stats: Stat[]
  readonly ctaTitle: React.ReactNode
  readonly ctaDescription: string
  readonly ctaButtonText: string
  readonly ctaButtonLink: string
  readonly ctaSubtext: string
  readonly onDemoSubmit: (data: DemoFormData) => void | Promise<void>
  readonly isLoading?: boolean
}

export function HomePage({
  heroTitle,
  heroDescription,
  heroBadges,
  heroFormTitle,
  heroFormSubtitle,
  problemsTitle,
  problems,
  solutionsTitle,
  solutionsSubtitle,
  solutions,
  statsTitle,
  stats,
  ctaTitle,
  ctaDescription,
  ctaButtonText,
  ctaButtonLink,
  ctaSubtext,
  onDemoSubmit,
  isLoading = false,
}: HomePageProps) {
  return (
    <div className="min-h-screen bg-white">
      <PageHeader />

      <HeroSection
        title={heroTitle}
        description={heroDescription}
        badges={heroBadges}
        formTitle={heroFormTitle}
        formSubtitle={heroFormSubtitle}
        onSubmit={onDemoSubmit}
        isLoading={isLoading}
      />

      <ProblemsSection title={problemsTitle} problems={problems} />

      <SolutionsSection title={solutionsTitle} subtitle={solutionsSubtitle} solutions={solutions} />

      <StatsSection title={statsTitle} stats={stats} />

      <CTASection
        title={ctaTitle}
        description={ctaDescription}
        buttonText={ctaButtonText}
        buttonLink={ctaButtonLink}
        subtext={ctaSubtext}
      />

      <PageFooter />
    </div>
  )
}
