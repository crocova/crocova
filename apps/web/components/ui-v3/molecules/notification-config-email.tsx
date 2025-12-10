"use client"

import { useEffect, useState } from "react"

import type { ConnectedEmailAccountDto } from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { EmailTemplateDto } from "@/types/email-template"
import type { EmailNotificationConfig, JourneyNotificationRecipient } from "@/types/journey"

import { Avatar } from "../atoms/avatar"
import { Dropdown } from "../atoms/dropdown"
import { Input } from "../atoms/input"
import { FormField } from "./form-field"

interface NotificationConfigEmailProps {
  config?: EmailNotificationConfig
  onUpdate: (config: EmailNotificationConfig) => void
}

export function NotificationConfigEmail({ config, onUpdate }: NotificationConfigEmailProps) {
  const t = useTranslations()
  const notify = useNotification()
  const { currentOrganization } = useOrganization()
  const [templates, setTemplates] = useState<EmailTemplateDto[]>([])
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false)
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedEmailAccountDto[]>([])
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false)

  // Fetch email templates
  useEffect(() => {
    const fetchTemplates = async () => {
      if (!currentOrganization?.id) return
      setIsLoadingTemplates(true)
      try {
        const response = await apiClient.getEmailTemplates(currentOrganization.id, {
          status: "PUBLISHED",
          limit: 100,
        })
        setTemplates(response.data)
      } catch (error) {
        console.error("Failed to fetch email templates:", error)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoadingTemplates(false)
      }
    }
    fetchTemplates()
  }, [currentOrganization?.id, notify, t])

  // Fetch connected Gmail accounts for all organization members
  useEffect(() => {
    const fetchConnectedAccounts = async () => {
      setIsLoadingAccounts(true)
      try {
        const accounts = await apiClient.getConnectedEmailAccounts(currentOrganization?.id)
        setConnectedAccounts(accounts.filter((a) => a.hasValidTokens))
      } catch (error) {
        console.error("Failed to fetch connected accounts:", error)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoadingAccounts(false)
      }
    }
    fetchConnectedAccounts()
  }, [currentOrganization?.id, notify, t])

  const recipientOptions = [
    { value: "APPLICANT", label: t("journeys.email.toApplicant") },
    { value: "HIRING_MANAGER", label: t("journeys.email.toHiringTeam") },
    { value: "TEAM_MEMBERS", label: t("journeys.email.toTeamMembers") },
    { value: "CUSTOM_EMAIL", label: t("journeys.email.toCustom") },
  ]

  const templateOptions = [
    { value: "", label: t("journeys.email.templatePlaceholder") },
    ...templates.map((template) => ({
      value: template.id,
      label: template.name,
    })),
  ]

  // Build sender options from connected accounts with avatar
  const senderOptions = [
    { value: "", label: t("journeys.email.senderPlaceholder") },
    ...connectedAccounts.map((account) => ({
      value: account.id,
      label: account.userName ? `${account.userName} <${account.email}>` : account.email,
      icon: (
        <Avatar
          src={account.image}
          alt={account.email}
          fallback={(account.userName || account.email).charAt(0).toUpperCase()}
          size="sm"
          className="h-5 w-5 text-[10px]"
        />
      ),
    })),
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
      {/* Sender Account Selection */}
      <FormField label={t("journeys.email.sender")}>
        <Dropdown
          options={senderOptions}
          value={config?.senderAccountId || ""}
          onChange={(value) => handleUpdate({ senderAccountId: value || undefined })}
          placeholder={t("journeys.email.senderPlaceholder")}
          size="md"
          fullWidth
          disabled={isLoadingAccounts}
        />
        {connectedAccounts.length === 0 && !isLoadingAccounts && (
          <p className="mt-2 text-xs text-amber-600">{t("journeys.email.noConnectedAccounts")}</p>
        )}
      </FormField>

      <FormField label={t("journeys.email.recipientType")}>
        <Dropdown
          options={recipientOptions}
          value={recipient}
          onChange={(value) => handleUpdate({ recipient: value as JourneyNotificationRecipient })}
          size="md"
          fullWidth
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
        <Dropdown
          options={templateOptions}
          value={config?.templateId || ""}
          onChange={(value) => handleUpdate({ templateId: value })}
          placeholder={t("journeys.email.templatePlaceholder")}
          size="md"
          fullWidth
          disabled={isLoadingTemplates}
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
