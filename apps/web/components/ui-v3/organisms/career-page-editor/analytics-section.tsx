"use client"

import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { Textarea } from "@/components/ui-v3/atoms/textarea"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface AnalyticsSectionProps {
  readonly gaTrackingId?: string
  readonly customHeadCode?: string
  readonly customBodyCode?: string
  readonly onChange: (data: {
    gaTrackingId?: string
    customHeadCode?: string
    customBodyCode?: string
  }) => void
  readonly disabled?: boolean
}

export function AnalyticsSection({
  gaTrackingId = "",
  customHeadCode = "",
  customBodyCode = "",
  onChange,
  disabled,
}: AnalyticsSectionProps) {
  const t = useTranslations()

  return (
    <SectionWrapper
      title={t("careerPage.sections.analytics")}
      description={t("careerPage.sections.analyticsDescription")}
    >
      <div className="space-y-4">
        {/* Google Analytics */}
        <div className="space-y-2">
          <Label>{t("careerPage.analytics.gaTrackingId")}</Label>
          <Input
            value={gaTrackingId}
            onChange={(e) => onChange({ gaTrackingId: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.analytics.gaTrackingIdPlaceholder")}
            className="font-mono"
          />
        </div>

        {/* Custom Head Code */}
        <div className="space-y-2">
          <Label>{t("careerPage.analytics.customHeadCode")}</Label>
          <Textarea
            value={customHeadCode}
            onChange={(e) => onChange({ customHeadCode: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.analytics.customHeadCodePlaceholder")}
            rows={4}
            className="font-mono text-sm"
          />
        </div>

        {/* Custom Body Code */}
        <div className="space-y-2">
          <Label>{t("careerPage.analytics.customBodyCode")}</Label>
          <Textarea
            value={customBodyCode}
            onChange={(e) => onChange({ customBodyCode: e.target.value })}
            disabled={disabled}
            placeholder={t("careerPage.analytics.customBodyCodePlaceholder")}
            rows={4}
            className="font-mono text-sm"
          />
        </div>
      </div>
    </SectionWrapper>
  )
}
