"use client"

import { ArticleHeader, Breadcrumbs, NextPrevNavigation } from "@/components/help"
import { ListIcon } from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"

export default function GlossaryPage() {
  const t = useTranslations()

  const terms = [
    "availability",
    "ats",
    "blockedTime",
    "bufferTime",
    "candidate",
    "candidatePool",
    "hiringManager",
    "hiringPipeline",
    "interviewTemplate",
    "interviewerPool",
    "journey",
    "loadBalancing",
    "meetingLink",
    "panelInterview",
    "recruiter",
    "reschedule",
    "roundRobin",
    "schedulingWindow",
    "selfScheduling",
    "selectionMode",
    "template",
    "timezone",
    "variables",
    "workload",
  ]

  // Group terms by first letter
  const groupedTerms = terms.reduce(
    (acc, term) => {
      const letter = t(`help.introduction.glossary.terms.${term}.title`).charAt(0).toUpperCase()
      if (!acc[letter]) {
        acc[letter] = []
      }
      acc[letter].push(term)
      return acc
    },
    {} as Record<string, string[]>
  )

  const sortedLetters = [...Object.keys(groupedTerms)].sort((a, b) => a.localeCompare(b))

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.introduction.glossary.title") },
        ]}
      />

      <ArticleHeader
        icon={<ListIcon size="lg" />}
        title={t("help.introduction.glossary.title")}
        description={t("help.introduction.glossary.lead")}
      />

      {sortedLetters.map((letter, index) => (
        <div key={letter}>
          <div className={`mb-4 flex items-center gap-3 ${index === 0 ? "mt-0" : "mt-8"}`}>
            <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#80018a] text-lg font-bold text-white">
              {letter}
            </div>
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="space-y-4">
            {groupedTerms[letter].map((term) => (
              <div key={term} className="border-l-4 border-[#80018a]/20 py-2 pl-4">
                <h3 className="font-semibold text-gray-900">
                  {t(`help.introduction.glossary.terms.${term}.title`)}
                </h3>
                <p className="mt-1 text-gray-600">
                  {t(`help.introduction.glossary.terms.${term}.description`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}

      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.quickStart"),
          href: "/help/introduction/quick-start",
        }}
        next={{
          title: t("help.common.navigation.sections.scheduler"),
          href: "/help/scheduler",
        }}
      />
    </div>
  )
}
