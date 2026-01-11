"use client"

import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { Textarea } from "@/components/ui-v3/atoms/textarea"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface AboutSectionProps {
  readonly aboutTitle?: string
  readonly aboutContent?: string
  readonly onChange: (data: { aboutTitle?: string; aboutContent?: string }) => void
  readonly disabled?: boolean
}

export function AboutSection({
  aboutTitle = "",
  aboutContent = "",
  onChange,
  disabled,
}: AboutSectionProps) {
  const t = useTranslations()

  return (
    <SectionWrapper
      title={t("careerPage.sections.about")}
      description={t("careerPage.sections.aboutDescription")}
    >
      <div className="space-y-4">
        {/* Section Title */}
        <div className="space-y-2">
          <Label>{t("careerPage.about.title")}</Label>
          <Input
            value={aboutTitle}
            onChange={(e) => onChange({ aboutTitle: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.about.titlePlaceholder")}
          />
        </div>

        {/* Content */}
        <div className="space-y-2">
          <Label>{t("careerPage.about.content")}</Label>
          <Textarea
            value={aboutContent}
            onChange={(e) => onChange({ aboutContent: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.about.contentPlaceholder")}
            rows={6}
            className="min-h-[150px]"
          />
          <p className="text-xs text-gray-500">{t("careerPage.about.htmlSupported")}</p>
        </div>
      </div>
    </SectionWrapper>
  )
}
