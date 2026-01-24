"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function TeamManagementPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const benefits = tObj<Record<string, string>>("help.admin.teamManagement.benefits.items") ?? {}
  const managingActions =
    tObj<Record<string, string>>("help.admin.teamManagement.managingTeams.actions") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.admin"),
            href: "/help/admin/organization-settings",
          },
          { label: t("help.admin.teamManagement.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        }
        title={t("help.admin.teamManagement.title")}
        description={t("help.admin.teamManagement.lead")}
        readingTime={t("help.admin.teamManagement.readingTime")}
      />

      {/* What Are Teams */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.teamManagement.whatAreTeams.title")}
        </h2>
        <p className="text-gray-600">{t("help.admin.teamManagement.whatAreTeams.description")}</p>
      </section>

      {/* Benefits */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.teamManagement.benefits.title")}
        </h2>

        <div className="grid gap-2 sm:grid-cols-2">
          {Object.values(benefits).map((benefit, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-green-500"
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
              <span className="text-sm text-gray-700">{benefit}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Creating a Team */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.admin.teamManagement.creatingTeam.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.admin.teamManagement.creatingTeam.step1.title")}
            description={t("help.admin.teamManagement.creatingTeam.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.admin.teamManagement.creatingTeam.step2.title")}
            description={t("help.admin.teamManagement.creatingTeam.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.admin.teamManagement.creatingTeam.step3.title")}
            description={t("help.admin.teamManagement.creatingTeam.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.admin.teamManagement.creatingTeam.step4.title")}
            description={t("help.admin.teamManagement.creatingTeam.step4.description")}
          />
          <StepCard
            stepNumber={5}
            title={t("help.admin.teamManagement.creatingTeam.step5.title")}
            description={t("help.admin.teamManagement.creatingTeam.step5.description")}
          />
        </div>
      </section>

      {/* Managing Teams */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.teamManagement.managingTeams.title")}
        </h2>

        <div className="space-y-2">
          {Object.values(managingActions).map((action, i) => (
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
              <span className="text-sm text-gray-700">{action}</span>
            </div>
          ))}
        </div>
      </section>

      <Callout variant="tip" title={t("help.common.ui.bestPractice")}>
        Create teams that mirror your organizational structure. This makes it easier to assign
        interviewers and track hiring progress across different departments.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.admin.organizationSettings.title"),
          href: "/help/admin/organization-settings",
        }}
        next={{
          title: t("help.admin.memberManagement.title"),
          href: "/help/admin/member-management",
        }}
      />
    </div>
  )
}
