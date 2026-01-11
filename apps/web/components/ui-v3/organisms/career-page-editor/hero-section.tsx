"use client"

import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { Textarea } from "@/components/ui-v3/atoms/textarea"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface HeroSectionProps {
  readonly heroHeadline?: string
  readonly heroSubheadline?: string
  readonly onChange: (data: { heroHeadline?: string; heroSubheadline?: string }) => void
  readonly disabled?: boolean
}

export function HeroSection({
  heroHeadline = "",
  heroSubheadline = "",
  onChange,
  disabled,
}: HeroSectionProps) {
  const t = useTranslations()

  return (
    <SectionWrapper
      title={t("careerPage.sections.hero")}
      description={t("careerPage.sections.heroDescription")}
    >
      <div className="space-y-4">
        {/* Headline */}
        <div className="space-y-2">
          <Label>{t("careerPage.hero.headline")}</Label>
          <Input
            value={heroHeadline}
            onChange={(e) => onChange({ heroHeadline: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.hero.headlinePlaceholder")}
          />
        </div>

        {/* Subheadline */}
        <div className="space-y-2">
          <Label>{t("careerPage.hero.subheadline")}</Label>
          <Textarea
            value={heroSubheadline}
            onChange={(e) => onChange({ heroSubheadline: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.hero.subheadlinePlaceholder")}
            rows={2}
          />
        </div>
      </div>
    </SectionWrapper>
  )
}
