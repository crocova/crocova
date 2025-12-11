"use client"

import { useTranslations } from "@/lib/i18n"
import type { SlackNotificationConfig } from "@/types/journey"

import { Checkbox } from "../atoms/checkbox"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Link } from "../atoms/link"
import { Select } from "../atoms/select"
import { FormField } from "./form-field"

interface NotificationConfigSlackProps {
  readonly config?: SlackNotificationConfig
  readonly onUpdate: (config: SlackNotificationConfig) => void
}

export function NotificationConfigSlack({ config, onUpdate }: NotificationConfigSlackProps) {
  const t = useTranslations()

  const handleUpdate = (updates: Partial<SlackNotificationConfig>) => {
    onUpdate({
      workspaceId: config?.workspaceId || "",
      channelId: config?.channelId || "",
      ...config,
      ...updates,
    })
  }

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.slack.workspace")}>
        <Select
          options={[{ value: "", label: t("journeys.slack.selectWorkspace") }]}
          value={config?.workspaceId || ""}
          onChange={(e) => handleUpdate({ workspaceId: e.target.value })}
          size="md"
        />
      </FormField>

      <FormField label={t("journeys.slack.channel")}>
        <Select
          options={[{ value: "", label: t("journeys.slack.selectChannel") }]}
          value={config?.channelId || ""}
          onChange={(e) => handleUpdate({ channelId: e.target.value })}
          size="md"
          disabled={!config?.workspaceId}
        />
      </FormField>

      <FormField label={t("journeys.slack.messageTemplate")}>
        <Input
          value={config?.messageTemplate || ""}
          onChange={(e) => handleUpdate({ messageTemplate: e.target.value })}
          placeholder={t("journeys.slack.messagePlaceholder")}
        />
      </FormField>

      <div className="space-y-2">
        <div className="flex cursor-pointer items-center gap-3">
          <Checkbox
            id="slack-include-applicant"
            checked={config?.includeApplicantDetails !== false}
            onCheckedChange={(checked) => handleUpdate({ includeApplicantDetails: checked })}
          />
          <Label htmlFor="slack-include-applicant" className="cursor-pointer text-sm text-gray-700">
            {t("journeys.slack.includeApplicantDetails")}
          </Label>
        </div>
        <div className="flex cursor-pointer items-center gap-3">
          <Checkbox
            id="slack-include-results"
            checked={config?.includeStepResults !== false}
            onCheckedChange={(checked) => handleUpdate({ includeStepResults: checked })}
          />
          <Label htmlFor="slack-include-results" className="cursor-pointer text-sm text-gray-700">
            {t("journeys.slack.includeStepResults")}
          </Label>
        </div>
      </div>

      {!config?.workspaceId && (
        <div className="rounded-sm bg-amber-50 p-3">
          <p className="text-sm text-amber-700">
            {t("journeys.slack.connectWorkspace")}{" "}
            <Link href="/dashboard/settings/integrations" variant="underline">
              {t("journeys.slack.settingsIntegrations")}
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
