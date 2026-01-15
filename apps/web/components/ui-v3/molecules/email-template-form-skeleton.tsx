"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  HelpCircleIcon,
  UsersIcon,
} from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { SkeletonBox } from "./loading-skeleton"

// Basic info section skeleton - shows real labels, skeleton for inputs
function BasicInfoSectionSkeleton() {
  const t = useTranslations()

  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header - real text */}
      <div className="flex items-start justify-between">
        <div>
          <Heading level={2} size="md" className="text-gray-900">
            {t("emailTemplates.form.basicInfo")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("emailTemplates.form.basicInfoSubtitle")}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" disabled className="gap-1.5 text-gray-400">
          <HelpCircleIcon size="sm" />
          <span>{t("common.help")}</span>
        </Button>
      </div>

      {/* Form fields - real labels, skeleton inputs */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Template Name */}
        <div className="space-y-2 lg:col-span-2">
          <Label className="text-sm font-medium text-gray-700">
            {t("emailTemplates.form.name")} <span className="text-red-500">*</span>
          </Label>
          <SkeletonBox className="h-10 w-full rounded-md" />
        </div>

        {/* Email Subject */}
        <div className="space-y-2 lg:col-span-2">
          <Label className="text-sm font-medium text-gray-700">
            {t("emailTemplates.form.subject")} <span className="text-red-500">*</span>
          </Label>
          <SkeletonBox className="h-10 w-full rounded-md" />
        </div>

        {/* Category */}
        <div className="space-y-2 lg:col-span-2">
          <Label className="text-sm font-medium text-gray-700">
            {t("emailTemplates.form.category")} <span className="text-red-500">*</span>
          </Label>
          <SkeletonBox className="h-10 w-full rounded-md" />
        </div>
      </div>
    </div>
  )
}

// Email body section skeleton - shows real labels, skeleton for editor
function EmailBodySectionSkeleton() {
  const t = useTranslations()

  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header - real text */}
      <div>
        <Heading level={2} size="md" className="text-gray-900">
          {t("emailTemplates.form.emailBody")}
        </Heading>
        <p className="mt-1 text-sm text-gray-500">{t("emailTemplates.form.emailBodySubtitle")}</p>
      </div>

      {/* Body field - real label, skeleton editor */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-gray-700">
          {t("emailTemplates.form.body")} <span className="text-red-500">*</span>
        </Label>
        <SkeletonBox className="h-[400px] w-full rounded-md" />
      </div>
    </div>
  )
}

// Variable palette skeleton - shows real headers and categories, skeleton for variable chips
function VariablePaletteSkeleton() {
  const t = useTranslations()

  // Category configuration matching the real VariablePalette
  const categories = [
    { key: "applicant", icon: <UsersIcon size="sm" className="text-gray-400" /> },
    { key: "job", icon: <BriefcaseIcon size="sm" className="text-gray-400" /> },
    { key: "organization", icon: <BuildingIcon size="sm" className="text-gray-400" /> },
    { key: "system", icon: <ClockIcon size="sm" className="text-gray-400" /> },
    { key: "interview", icon: <CalendarIcon size="sm" className="text-gray-400" /> },
  ]

  return (
    <div className="flex h-[600px] flex-col overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
      {/* Header - real text */}
      <div className="border-b border-gray-100 px-4 py-3">
        <Heading level={3} size="sm" className="text-gray-900">
          {t("emailTemplates.variables.title")}
        </Heading>
      </div>

      {/* Search - real input, disabled */}
      <div className="border-b border-gray-100 px-3 py-2">
        <Input
          type="text"
          placeholder={t("emailTemplates.variables.search")}
          className="h-8 text-sm"
          disabled
        />
      </div>

      {/* Variables List - real category headers, skeleton chips */}
      <div className="flex-1 overflow-y-auto">
        {categories.map((category, index) => (
          <div key={category.key}>
            {/* Section divider (except first) */}
            {index > 0 && <div className="border-t border-gray-100" />}

            {/* Section Header - real */}
            <div className="flex items-center gap-2 px-4 py-2">
              {category.icon}
              <span className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                {t(`emailTemplates.variables.categories.${category.key}`)}
              </span>
            </div>

            {/* Variable rows - skeleton */}
            <div className="space-y-1 px-4 pb-2">
              {/* 2-3 variable placeholders per category */}
              {Array.from({ length: category.key === "applicant" ? 3 : 2 }).map((_, i) => (
                <div key={`${category.key}-skeleton-${i}`} className="flex flex-col gap-1.5 py-2">
                  <SkeletonBox className="h-4 w-24" /> {/* Label */}
                  <SkeletonBox className="h-6 w-28 rounded-full" /> {/* Chip */}
                  <SkeletonBox className="h-7 w-full rounded-md" /> {/* Input */}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Section divider
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

export interface EmailTemplateFormSkeletonProps {
  readonly className?: string
  readonly showVariablePalette?: boolean
}

/**
 * Skeleton loading state for EmailTemplateFormTemplate.
 * Shows real UI elements immediately (titles, labels, buttons, category headers)
 * with skeleton placeholders only for input field values.
 */
export function EmailTemplateFormSkeleton({
  className,
  showVariablePalette = true,
}: EmailTemplateFormSkeletonProps) {
  return (
    <div className={cn("flex gap-6 px-6 py-4", className)}>
      {/* Form Card */}
      <div className="min-w-0 flex-1">
        <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
          <BasicInfoSectionSkeleton />
          <SectionDivider />
          <EmailBodySectionSkeleton />
        </div>
      </div>

      {/* Variable Palette */}
      {showVariablePalette && (
        <div className="sticky top-8 h-fit w-80 flex-shrink-0">
          <VariablePaletteSkeleton />
        </div>
      )}
    </div>
  )
}
