"use client"

import { ArticleHeader, Breadcrumbs, Callout, FAQ, NextPrevNavigation } from "@/components/help"
import { HelpCircleIcon } from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"

export default function FAQPage() {
  const t = useTranslations()

  // FAQ categories with questions and answers
  const faqCategories = [
    {
      title: t("help.troubleshooting.faq.categories.scheduling.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.categories.scheduling.q1.question"),
          answer: t("help.troubleshooting.faq.categories.scheduling.q1.answer"),
        },
        {
          question: t("help.troubleshooting.faq.categories.scheduling.q2.question"),
          answer: t("help.troubleshooting.faq.categories.scheduling.q2.answer"),
        },
        {
          question: t("help.troubleshooting.faq.categories.scheduling.q3.question"),
          answer: t("help.troubleshooting.faq.categories.scheduling.q3.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.categories.templates.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.categories.templates.q1.question"),
          answer: t("help.troubleshooting.faq.categories.templates.q1.answer"),
        },
        {
          question: t("help.troubleshooting.faq.categories.templates.q2.question"),
          answer: t("help.troubleshooting.faq.categories.templates.q2.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.categories.availability.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.categories.availability.q1.question"),
          answer: t("help.troubleshooting.faq.categories.availability.q1.answer"),
        },
        {
          question: t("help.troubleshooting.faq.categories.availability.q2.question"),
          answer: t("help.troubleshooting.faq.categories.availability.q2.answer"),
        },
        {
          question: t("help.troubleshooting.faq.categories.availability.q3.question"),
          answer: t("help.troubleshooting.faq.categories.availability.q3.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.poolQuestions.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.poolQuestions.selectionModes.question"),
          answer: t("help.troubleshooting.faq.poolQuestions.selectionModes.answer"),
        },
        {
          question: t("help.troubleshooting.faq.poolQuestions.multiplePools.question"),
          answer: t("help.troubleshooting.faq.poolQuestions.multiplePools.answer"),
        },
        {
          question: t("help.troubleshooting.faq.poolQuestions.capacityLimits.question"),
          answer: t("help.troubleshooting.faq.poolQuestions.capacityLimits.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.bookingQuestions.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.bookingQuestions.linkValidity.question"),
          answer: t("help.troubleshooting.faq.bookingQuestions.linkValidity.answer"),
        },
        {
          question: t("help.troubleshooting.faq.bookingQuestions.rescheduleMultiple.question"),
          answer: t("help.troubleshooting.faq.bookingQuestions.rescheduleMultiple.answer"),
        },
        {
          question: t("help.troubleshooting.faq.bookingQuestions.timezone.question"),
          answer: t("help.troubleshooting.faq.bookingQuestions.timezone.answer"),
        },
        {
          question: t("help.troubleshooting.faq.bookingQuestions.sameDayBooking.question"),
          answer: t("help.troubleshooting.faq.bookingQuestions.sameDayBooking.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.calendarQuestions.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.calendarQuestions.whichCalendars.question"),
          answer: t("help.troubleshooting.faq.calendarQuestions.whichCalendars.answer"),
        },
        {
          question: t("help.troubleshooting.faq.calendarQuestions.multipleCalendars.question"),
          answer: t("help.troubleshooting.faq.calendarQuestions.multipleCalendars.answer"),
        },
        {
          question: t("help.troubleshooting.faq.calendarQuestions.syncSpeed.question"),
          answer: t("help.troubleshooting.faq.calendarQuestions.syncSpeed.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.notificationQuestions.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.notificationQuestions.disableReminders.question"),
          answer: t("help.troubleshooting.faq.notificationQuestions.disableReminders.answer"),
        },
        {
          question: t(
            "help.troubleshooting.faq.notificationQuestions.rescheduleNotification.question"
          ),
          answer: t("help.troubleshooting.faq.notificationQuestions.rescheduleNotification.answer"),
        },
        {
          question: t("help.troubleshooting.faq.notificationQuestions.customizeEmails.question"),
          answer: t("help.troubleshooting.faq.notificationQuestions.customizeEmails.answer"),
        },
      ],
    },
    {
      title: t("help.troubleshooting.faq.adminQuestions.title"),
      items: [
        {
          question: t("help.troubleshooting.faq.adminQuestions.analytics.question"),
          answer: t("help.troubleshooting.faq.adminQuestions.analytics.answer"),
        },
        {
          question: t("help.troubleshooting.faq.adminQuestions.exportData.question"),
          answer: t("help.troubleshooting.faq.adminQuestions.exportData.answer"),
        },
        {
          question: t("help.troubleshooting.faq.adminQuestions.restrictScheduling.question"),
          answer: t("help.troubleshooting.faq.adminQuestions.restrictScheduling.answer"),
        },
      ],
    },
  ]

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.troubleshooting"),
            href: "/help/scheduler/troubleshooting/common-issues",
          },
          { label: t("help.common.navigation.items.faq") },
        ]}
      />

      {/* Article Header */}
      <ArticleHeader
        icon={<HelpCircleIcon size="lg" />}
        title={t("help.troubleshooting.faq.title")}
        description={t("help.troubleshooting.faq.lead")}
      />

      {/* Intro text */}
      <p className="mb-8 text-gray-600">{t("help.troubleshooting.faq.intro")}</p>

      {/* FAQ Accordion */}
      <FAQ categories={faqCategories} allowMultiple />

      {/* Still need help */}
      <Callout variant="note" title={t("help.troubleshooting.faq.stillNeedHelp.title")}>
        <p>
          {t("help.troubleshooting.faq.stillNeedHelp.description")}{" "}
          <a href="mailto:support@crocova.com" className="font-medium text-blue-700 underline">
            support@crocova.com
          </a>
        </p>
      </Callout>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.commonIssues"),
          href: "/help/scheduler/troubleshooting/common-issues",
        }}
      />
    </div>
  )
}
