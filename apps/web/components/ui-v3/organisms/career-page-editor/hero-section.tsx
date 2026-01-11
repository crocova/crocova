"use client"

import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { Textarea } from "@/components/ui-v3/atoms/textarea"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface HeroSectionProps {
  readonly heroHeadline?: string
  readonly heroSubheadline?: string
  readonly heroCtaText?: string
  readonly heroCtaUrl?: string
  readonly onChange: (data: {
    heroHeadline?: string
    heroSubheadline?: string
    heroCtaText?: string
    heroCtaUrl?: string
  }) => void
  readonly disabled?: boolean
}

export function HeroSection({
  heroHeadline = "",
  heroSubheadline = "",
  heroCtaText = "",
  heroCtaUrl = "",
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

        {/* CTA Button */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t("careerPage.hero.ctaText")}</Label>
            <Input
              value={heroCtaText}
              onChange={(e) => onChange({ heroCtaText: e.target.value })}
              disabled={disabled}
              placeholder={t("careerPage.hero.ctaTextPlaceholder")}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("careerPage.hero.ctaUrl")}</Label>
            <Input
              value={heroCtaUrl}
              onChange={(e) => onChange({ heroCtaUrl: e.target.value })}
              disabled={disabled}
              placeholder={t("careerPage.hero.ctaUrlPlaceholder")}
            />
          </div>
        </div>
      </div>
    </SectionWrapper>
  )
}
