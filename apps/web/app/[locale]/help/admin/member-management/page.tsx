"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function MemberManagementPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const roles =
    tObj<Record<string, { name: string; description: string }>>(
      "help.admin.memberManagement.roles.types"
    ) ?? {}
  const managingActions =
    tObj<Record<string, string>>("help.admin.memberManagement.managingMembers.actions") ?? {}

  const getRoleColor = (role: string) => {
    switch (role) {
      case "owner":
        return "bg-purple-100 text-purple-800"
      case "admin":
        return "bg-blue-100 text-blue-800"
      case "member":
        return "bg-green-100 text-green-800"
      case "viewer":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.admin"),
            href: "/help/admin/organization-settings",
          },
          { label: t("help.admin.memberManagement.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        }
        title={t("help.admin.memberManagement.title")}
        description={t("help.admin.memberManagement.lead")}
        readingTime={t("help.admin.memberManagement.readingTime")}
      />

      {/* Overview */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.memberManagement.overview.title")}
        </h2>
        <p className="text-gray-600">{t("help.admin.memberManagement.overview.description")}</p>
      </section>

      {/* Inviting Members */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.admin.memberManagement.invitingMembers.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.admin.memberManagement.invitingMembers.step1.title")}
            description={t("help.admin.memberManagement.invitingMembers.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.admin.memberManagement.invitingMembers.step2.title")}
            description={t("help.admin.memberManagement.invitingMembers.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.admin.memberManagement.invitingMembers.step3.title")}
            description={t("help.admin.memberManagement.invitingMembers.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.admin.memberManagement.invitingMembers.step4.title")}
            description={t("help.admin.memberManagement.invitingMembers.step4.description")}
          />
          <StepCard
            stepNumber={5}
            title={t("help.admin.memberManagement.invitingMembers.step5.title")}
            description={t("help.admin.memberManagement.invitingMembers.step5.description")}
          />
        </div>
      </section>

      {/* Member Roles */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.memberManagement.roles.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.admin.memberManagement.roles.description")}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(roles).map(([key, role]) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4"
            >
              <span
                className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${getRoleColor(key)}`}
              >
                {role.name}
              </span>
              <span className="text-sm text-gray-600">{role.description}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Managing Members */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.memberManagement.managingMembers.title")}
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

      <Callout variant="warning" title={t("help.common.ui.important")}>
        Be careful when assigning the Admin role. Admins can invite and manage other members, which
        gives them significant control over your organization.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.admin.teamManagement.title"),
          href: "/help/admin/team-management",
        }}
        next={{
          title: t("help.admin.integrations.title"),
          href: "/help/admin/integrations",
        }}
      />
    </div>
  )
}
