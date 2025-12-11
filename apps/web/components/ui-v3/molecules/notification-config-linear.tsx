"use client"

import { useTranslations } from "@/lib/i18n"
import type { LinearNotificationConfig } from "@/types/journey"

import { Input } from "../atoms/input"
import { Link } from "../atoms/link"
import { Select } from "../atoms/select"
import { FormField } from "./form-field"

interface NotificationConfigLinearProps {
  readonly config?: LinearNotificationConfig
  readonly onUpdate: (config: LinearNotificationConfig) => void
}

export function NotificationConfigLinear({ config, onUpdate }: NotificationConfigLinearProps) {
  const t = useTranslations()

  const priorityOptions = [
    { value: "0", label: t("journeys.linear.noPriority") },
    { value: "1", label: t("journeys.linear.urgent") },
    { value: "2", label: t("journeys.linear.high") },
    { value: "3", label: t("journeys.linear.medium") },
    { value: "4", label: t("journeys.linear.low") },
  ]

  const handleUpdate = (updates: Partial<LinearNotificationConfig>) => {
    onUpdate({
      teamId: config?.teamId || "",
      ...config,
      ...updates,
    })
  }

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.linear.team")}>
        <Select
          options={[{ value: "", label: t("journeys.linear.selectTeam") }]}
          value={config?.teamId || ""}
          onChange={(e) => handleUpdate({ teamId: e.target.value })}
          size="md"
        />
      </FormField>

      <FormField label={t("journeys.linear.project")}>
        <Select
          options={[{ value: "", label: t("journeys.linear.noProject") }]}
          value={config?.projectId || ""}
          onChange={(e) => handleUpdate({ projectId: e.target.value })}
          size="md"
          disabled={!config?.teamId}
        />
      </FormField>

      <FormField label={t("journeys.linear.issueTitle")}>
        <Input
          value={config?.issueTitle || ""}
          onChange={(e) => handleUpdate({ issueTitle: e.target.value })}
          placeholder={t("journeys.linear.issueTitlePlaceholder")}
        />
      </FormField>

      <FormField label={t("journeys.linear.issueDescription")}>
        <Input
          value={config?.issueDescription || ""}
          onChange={(e) => handleUpdate({ issueDescription: e.target.value })}
          placeholder={t("journeys.linear.issueDescriptionPlaceholder")}
        />
      </FormField>

      <FormField label={t("journeys.linear.priority")}>
        <Select
          options={priorityOptions}
          value={String(config?.priority ?? 2)}
          onChange={(e) =>
            handleUpdate({ priority: parseInt(e.target.value) as 0 | 1 | 2 | 3 | 4 })
          }
          size="md"
        />
      </FormField>

      {!config?.teamId && (
        <div className="rounded-sm bg-indigo-50 p-3">
          <p className="text-sm text-indigo-700">
            {t("journeys.linear.connectWorkspace")}{" "}
            <Link href="/dashboard/settings/integrations" variant="underline">
              {t("journeys.linear.settingsIntegrations")}
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
