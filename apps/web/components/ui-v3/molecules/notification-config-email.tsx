"use client"

import { useTranslations } from "@/lib/i18n"
import type { EmailNotificationConfig, JourneyNotificationRecipient } from "@/types/journey"

import { Input } from "../atoms/input"
import { Select } from "../atoms/select"
import { FormField } from "./form-field"

interface NotificationConfigEmailProps {
  config?: EmailNotificationConfig
  onUpdate: (config: EmailNotificationConfig) => void
}

export function NotificationConfigEmail({ config, onUpdate }: NotificationConfigEmailProps) {
  const t = useTranslations()

  const recipientOptions = [
    { value: "APPLICANT", label: t("journeys.email.toApplicant") },
    { value: "HIRING_MANAGER", label: t("journeys.email.toHiringTeam") },
    { value: "TEAM_MEMBERS", label: t("journeys.email.toTeamMembers") },
    { value: "CUSTOM_EMAIL", label: t("journeys.email.toCustom") },
  ]

  const templateOptions = [
    { value: "", label: t("journeys.email.templatePlaceholder") },
    { value: "step-success", label: t("journeys.notifications.success") },
    { value: "step-failure", label: t("journeys.notifications.failure") },
    { value: "interview-scheduled", label: t("emailTemplates.categories.interviewInvitation") },
    { value: "application-received", label: t("emailTemplates.categories.confirmation") },
  ]
  const recipient = config?.recipient || "APPLICANT"

  const handleUpdate = (updates: Partial<EmailNotificationConfig>) => {
    onUpdate({
      recipient: config?.recipient || "APPLICANT",
      ...config,
      ...updates,
    })
  }

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.email.recipientType")}>
        <Select
          options={recipientOptions}
          value={recipient}
          onChange={(e) =>
            handleUpdate({ recipient: e.target.value as JourneyNotificationRecipient })
          }
          size="md"
        />
      </FormField>

      {recipient === "CUSTOM_EMAIL" && (
        <FormField label={t("journeys.email.customEmail")}>
          <Input
            type="email"
            value={config?.customEmail || ""}
            onChange={(e) => handleUpdate({ customEmail: e.target.value })}
            placeholder={t("journeys.email.customEmailPlaceholder")}
          />
        </FormField>
      )}

      <FormField label={t("journeys.email.template")}>
        <Select
          options={templateOptions}
          value={config?.templateId || ""}
          onChange={(e) => handleUpdate({ templateId: e.target.value })}
          size="md"
        />
      </FormField>

      <FormField label={`${t("journeys.email.subject")} (${t("common.optional")})`}>
        <Input
          value={config?.subject || ""}
          onChange={(e) => handleUpdate({ subject: e.target.value })}
          placeholder={t("journeys.email.subjectPlaceholder")}
        />
      </FormField>

      <div className="rounded-sm bg-blue-50 p-3">
        <p className="text-sm text-blue-700">{t("journeys.email.includesApplicantData")}</p>
      </div>
    </div>
  )
}
