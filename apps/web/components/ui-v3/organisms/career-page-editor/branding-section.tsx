"use client"

import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface BrandingSectionProps {
  readonly primaryColor?: string
  readonly secondaryColor?: string
  readonly heroImageUrl?: string
  readonly heroOverlayColor?: string
  readonly heroOverlayOpacity?: number
  readonly onChange: (data: {
    primaryColor?: string
    secondaryColor?: string
    heroImageUrl?: string
    heroOverlayColor?: string
    heroOverlayOpacity?: number
  }) => void
  readonly disabled?: boolean
}

export function BrandingSection({
  primaryColor = "#8a0194",
  secondaryColor = "#6b0073",
  heroImageUrl = "",
  heroOverlayColor = "#000000",
  heroOverlayOpacity = 0.5,
  onChange,
  disabled,
}: BrandingSectionProps) {
  const t = useTranslations()

  const handleColorChange = (field: string, value: string) => {
    onChange({ [field]: value })
  }

  return (
    <SectionWrapper
      title={t("careerPage.sections.branding")}
      description={t("careerPage.sections.brandingDescription")}
    >
      <div className="space-y-6">
        {/* Colors Row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Primary Color */}
          <div className="space-y-2">
            <Label>{t("careerPage.branding.primaryColor")}</Label>
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native color input type not supported by Input atom */}
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => handleColorChange("primaryColor", e.target.value)}
                disabled={disabled}
                className="h-10 w-14 cursor-pointer rounded border border-gray-200 p-1"
              />
              <Input
                value={primaryColor}
                onChange={(e) => handleColorChange("primaryColor", e.target.value)}
                disabled={disabled}
                className="flex-1 font-mono text-sm"
                placeholder="#8a0194"
              />
            </div>
          </div>

          {/* Secondary Color */}
          <div className="space-y-2">
            <Label>{t("careerPage.branding.secondaryColor")}</Label>
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native color input type not supported by Input atom */}
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => handleColorChange("secondaryColor", e.target.value)}
                disabled={disabled}
                className="h-10 w-14 cursor-pointer rounded border border-gray-200 p-1"
              />
              <Input
                value={secondaryColor}
                onChange={(e) => handleColorChange("secondaryColor", e.target.value)}
                disabled={disabled}
                className="flex-1 font-mono text-sm"
                placeholder="#6b0073"
              />
            </div>
          </div>
        </div>

        {/* Hero Background Image */}
        <div className="space-y-2">
          <Label>{t("careerPage.branding.heroImage")}</Label>
          <p className="text-xs text-gray-500">{t("careerPage.branding.heroImageDescription")}</p>
          <Input
            value={heroImageUrl}
            onChange={(e) => onChange({ heroImageUrl: e.target.value })}
            disabled={disabled}
            placeholder="https://..."
          />
          {heroImageUrl && (
            <div className="relative mt-2 h-32 overflow-hidden rounded-lg border border-gray-200">
              {/* eslint-disable-next-line crocova/no-html-in-compositions -- Use native img for dynamic URL previews */}
              <img
                src={heroImageUrl}
                alt={t("careerPage.branding.heroBackgroundAlt")}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none"
                }}
              />
            </div>
          )}
        </div>

        {/* Overlay Settings */}
        <div className="grid grid-cols-2 gap-4">
          {/* Overlay Color */}
          <div className="space-y-2">
            <Label>{t("careerPage.branding.overlayColor")}</Label>
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native color input type not supported by Input atom */}
              <input
                type="color"
                value={heroOverlayColor}
                onChange={(e) => onChange({ heroOverlayColor: e.target.value })}
                disabled={disabled}
                className="h-10 w-14 cursor-pointer rounded border border-gray-200 p-1"
              />
              <Input
                value={heroOverlayColor}
                onChange={(e) => onChange({ heroOverlayColor: e.target.value })}
                disabled={disabled}
                className="flex-1 font-mono text-sm"
                placeholder="#000000"
              />
            </div>
          </div>

          {/* Overlay Opacity */}
          <div className="space-y-2">
            <Label>
              {t("careerPage.branding.overlayOpacity")}: {Math.round(heroOverlayOpacity * 100)}%
            </Label>
            {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native range input type not supported by Input atom */}
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={heroOverlayOpacity}
              onChange={(e) => onChange({ heroOverlayOpacity: parseFloat(e.target.value) })}
              disabled={disabled}
              className="h-10 w-full cursor-pointer"
            />
          </div>
        </div>
      </div>
    </SectionWrapper>
  )
}
