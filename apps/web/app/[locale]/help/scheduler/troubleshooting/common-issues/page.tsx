"use client"

import { useTranslations } from "@/lib/i18n"

export default function CommonIssuesPage() {
  const t = useTranslations()

  return (
    <div>
      <h1>{t("help.troubleshooting.commonIssues.title")}</h1>
      <p className="lead">{t("help.troubleshooting.commonIssues.lead")}</p>
      {/* Content to be expanded */}
    </div>
  )
}
