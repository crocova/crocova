"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  ComparisonTable,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { BellIcon, CheckIcon } from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"

export default function SettingUpRemindersPage() {
  const t = useTranslations()

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          { label: t("help.reminders.settingUpReminders.title") },
        ]}
      />

      <ArticleHeader
        icon={<BellIcon size="lg" />}
        title={t("help.reminders.settingUpReminders.title")}
        description={t("help.reminders.settingUpReminders.lead")}
      />

      <div className="space-y-8">
        {/* Step 1: Why Reminders Matter */}
        <StepCard stepNumber={1} title={t("help.reminders.settingUpReminders.whyMatter.title")}>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["reduceNoShows", "improvePreparation", "professionalImpression", "saveTime"].map(
              (item) => (
                <div key={item} className="rounded-sm border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-start gap-3">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="font-medium text-gray-900">
                      {t(`help.reminders.settingUpReminders.whyMatter.${item}`)}
                    </span>
                  </div>
                </div>
              )
            )}
          </div>
        </StepCard>

        {/* Step 2: Reminder Types */}
        <StepCard stepNumber={2} title={t("help.reminders.settingUpReminders.reminderTypes.title")}>
          <ComparisonTable
            className="mt-4"
            headers={[
              t("help.reminders.settingUpReminders.reminderTypes.headers.type"),
              t("help.reminders.settingUpReminders.reminderTypes.headers.recipient"),
              t("help.reminders.settingUpReminders.reminderTypes.headers.purpose"),
            ]}
            rows={[
              [
                t("help.reminders.settingUpReminders.reminderTypes.candidateReminder.type"),
                t("help.reminders.settingUpReminders.reminderTypes.candidateReminder.recipient"),
                t("help.reminders.settingUpReminders.reminderTypes.candidateReminder.purpose"),
              ],
              [
                t("help.reminders.settingUpReminders.reminderTypes.interviewerReminder.type"),
                t("help.reminders.settingUpReminders.reminderTypes.interviewerReminder.recipient"),
                t("help.reminders.settingUpReminders.reminderTypes.interviewerReminder.purpose"),
              ],
              [
                t("help.reminders.settingUpReminders.reminderTypes.feedbackReminder.type"),
                t("help.reminders.settingUpReminders.reminderTypes.feedbackReminder.recipient"),
                t("help.reminders.settingUpReminders.reminderTypes.feedbackReminder.purpose"),
              ],
            ]}
          />
        </StepCard>

        {/* Step 3: Best Practices */}
        <StepCard stepNumber={3} title={t("help.reminders.settingUpReminders.bestPractices.title")}>
          <div className="mt-3 rounded-sm border border-gray-200 bg-gray-50 p-4">
            <ul className="space-y-3">
              {[
                "dontOverRemind",
                "includeMeetingLinks",
                "customizeForType",
                "monitorEffectiveness",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-gray-700">
                    {t(`help.reminders.settingUpReminders.bestPractices.${item}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </StepCard>

        {/* Tip Callout */}
        <Callout variant="tip" title={t("help.common.ui.tip")}>
          {t("help.reminders.settingUpReminders.settingUp.tip")}
        </Callout>
      </div>

      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.cancellations"),
          href: "/help/scheduler/booking/cancellations",
        }}
        next={{
          title: t("help.common.navigation.items.customizingNotifications"),
          href: "/help/scheduler/reminders/customizing-notifications",
        }}
      />
    </div>
  )
}
