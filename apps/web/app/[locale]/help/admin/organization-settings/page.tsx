"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function OrganizationSettingsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const basicInfoFields =
    tObj<Record<string, string>>("help.admin.organizationSettings.basicInfo.fields") ?? {}
  const brandingOptions =
    tObj<Record<string, string>>("help.admin.organizationSettings.branding.options") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.admin"),
            href: "/help/admin/organization-settings",
          },
          { label: t("help.admin.organizationSettings.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
            />
          </svg>
        }
        title={t("help.admin.organizationSettings.title")}
        description={t("help.admin.organizationSettings.lead")}
        readingTime={t("help.admin.organizationSettings.readingTime")}
      />

      {/* What Are Settings */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.organizationSettings.whatAreSettings.title")}
        </h2>
        <p className="text-gray-600">
          {t("help.admin.organizationSettings.whatAreSettings.description")}
        </p>
      </section>

      {/* Accessing Settings */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.admin.organizationSettings.accessingSettings.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.admin.organizationSettings.accessingSettings.step1.title")}
            description={t("help.admin.organizationSettings.accessingSettings.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.admin.organizationSettings.accessingSettings.step2.title")}
            description={t("help.admin.organizationSettings.accessingSettings.step2.description")}
          />
        </div>
      </section>

      {/* Basic Information */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.organizationSettings.basicInfo.title")}
        </h2>

        <div className="space-y-2">
          {Object.values(basicInfoFields).map((field, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <span className="text-sm text-gray-700">{field}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Branding */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.organizationSettings.branding.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.admin.organizationSettings.branding.description")}
        </p>

        <div className="space-y-2">
          {Object.values(brandingOptions).map((option, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-sm text-gray-700">{option}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Plan & Billing */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.organizationSettings.planInfo.title")}
        </h2>
        <p className="text-gray-600">{t("help.admin.organizationSettings.planInfo.description")}</p>
      </section>

      <Callout variant="tip" title={t("help.common.ui.tip")}>
        Keep your organization profile up to date. This information appears on your career page and
        in candidate communications, helping attract the right talent.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.journeys.managingExecutions.title"),
          href: "/help/journeys/managing-executions",
        }}
        next={{
          title: t("help.admin.teamManagement.title"),
          href: "/help/admin/team-management",
        }}
      />
    </div>
  )
}
