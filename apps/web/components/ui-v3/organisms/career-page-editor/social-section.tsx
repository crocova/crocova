"use client"

import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface SocialLinks {
  twitter?: string
  linkedin?: string
  facebook?: string
  instagram?: string
  glassdoor?: string
  website?: string
}

interface SocialSectionProps {
  readonly socialLinks?: SocialLinks
  readonly onChange: (socialLinks: SocialLinks) => void
  readonly disabled?: boolean
}

const SOCIAL_FIELDS = [
  { key: "website", icon: "🌐", placeholder: "https://yourcompany.com" },
  { key: "linkedin", icon: "💼", placeholder: "https://linkedin.com/company/..." },
  { key: "twitter", icon: "𝕏", placeholder: "https://twitter.com/..." },
  { key: "facebook", icon: "📘", placeholder: "https://facebook.com/..." },
  { key: "instagram", icon: "📷", placeholder: "https://instagram.com/..." },
  { key: "glassdoor", icon: "🚪", placeholder: "https://glassdoor.com/..." },
] as const

export function SocialSection({ socialLinks = {}, onChange, disabled }: SocialSectionProps) {
  const t = useTranslations()

  const handleChange = (key: string, value: string) => {
    onChange({ ...socialLinks, [key]: value || undefined })
  }

  return (
    <SectionWrapper
      title={t("careerPage.sections.social")}
      description={t("careerPage.sections.socialDescription")}
    >
      <div className="space-y-3">
        {SOCIAL_FIELDS.map((field) => (
          <div key={field.key} className="flex items-center gap-3">
            <span className="w-8 text-center text-xl">{field.icon}</span>
            <div className="flex-1">
              <Label className="sr-only">{t(`careerPage.social.${field.key}`)}</Label>
              <Input
                value={socialLinks[field.key as keyof SocialLinks] || ""}
                onChange={(e) => handleChange(field.key, e.target.value)}
                disabled={disabled}
                placeholder={field.placeholder}
              />
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  )
}
