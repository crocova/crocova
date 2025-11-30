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
  heroTitle: React.ReactNode
  heroDescription: string
  heroBadges: string
  heroFormTitle: string
  heroFormSubtitle: string
  problemsTitle: string
  problems: Problem[]
  solutionsTitle: string
  solutionsSubtitle: string
  solutions: Solution[]
  statsTitle: string
  stats: Stat[]
  ctaTitle: React.ReactNode
  ctaDescription: string
  ctaButtonText: string
  ctaButtonLink: string
  ctaSubtext: string
  onDemoSubmit: (data: DemoFormData) => void | Promise<void>
  isLoading?: boolean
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
