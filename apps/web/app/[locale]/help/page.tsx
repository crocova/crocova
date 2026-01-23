"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { Callout, CardGrid, FeatureCard, HeroSection } from "@/components/help"
import { useTranslations } from "@/lib/i18n"

// Role cards with icons
const roleCards = [
  {
    key: "recruiters",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    ),
  },
  {
    key: "hiringManagers",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
    ),
  },
  {
    key: "interviewers",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    key: "administrators",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
]

// Popular articles for quick access
const popularArticles = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.popular.quickStart.title",
    descriptionKey: "help.introduction.welcome.popular.quickStart.description",
    href: "/help/introduction/quick-start",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.popular.templates.title",
    descriptionKey: "help.introduction.welcome.popular.templates.description",
    href: "/help/scheduler/interview-templates/creating-templates",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.popular.availability.title",
    descriptionKey: "help.introduction.welcome.popular.availability.description",
    href: "/help/scheduler/availability/setting-availability",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.popular.faq.title",
    descriptionKey: "help.introduction.welcome.popular.faq.description",
    href: "/help/scheduler/troubleshooting/faq",
  },
]

// Feature sections for browsing
const features = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.browse.scheduler.title",
    descriptionKey: "help.introduction.welcome.browse.scheduler.description",
    href: "/help/scheduler",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.browse.pools.title",
    descriptionKey: "help.introduction.welcome.browse.pools.description",
    href: "/help/scheduler/interviewer-pools/creating-pools",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
    ),
    titleKey: "help.introduction.welcome.browse.reminders.title",
    descriptionKey: "help.introduction.welcome.browse.reminders.description",
    href: "/help/scheduler/reminders/setting-up-reminders",
  },
]

export default function HelpWelcome() {
  const t = useTranslations()
  const { locale } = useParams()

  return (
    <div className="-m-8">
      {/* Hero Section */}
      <HeroSection
        title={t("help.introduction.welcome.hero.title")}
        subtitle={t("help.introduction.welcome.hero.subtitle")}
        showSearch
        searchPlaceholder={t("help.common.header.searchPlaceholder")}
        className="rounded-t-sm"
      />

      <div className="p-8">
        {/* Popular Articles */}
        <section className="mb-12">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {t("help.introduction.welcome.popular.title")}
          </h2>
          <CardGrid columns={2}>
            {popularArticles.map((article) => (
              <FeatureCard
                key={article.href}
                icon={article.icon}
                title={t(article.titleKey)}
                description={t(article.descriptionKey)}
                href={article.href}
                linkText={t("help.common.ui.learnMore")}
              />
            ))}
          </CardGrid>
        </section>

        {/* Who Is This For */}
        <section className="mb-12">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {t("help.introduction.welcome.whoIsThisFor.title")}
          </h2>
          <CardGrid columns={2}>
            {roleCards.map((role) => (
              <FeatureCard
                key={role.key}
                icon={role.icon}
                title={t(`help.introduction.welcome.whoIsThisFor.${role.key}.title`)}
                description={t(`help.introduction.welcome.whoIsThisFor.${role.key}.description`)}
              />
            ))}
          </CardGrid>
        </section>

        {/* Browse by Topic */}
        <section className="mb-12">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {t("help.introduction.welcome.browse.title")}
          </h2>
          <CardGrid columns={3}>
            {features.map((feature) => (
              <FeatureCard
                key={feature.href}
                icon={feature.icon}
                title={t(feature.titleKey)}
                description={t(feature.descriptionKey)}
                href={feature.href}
                linkText={t("help.common.ui.explore")}
              />
            ))}
          </CardGrid>
        </section>

        {/* Quick Links */}
        <section className="mb-8">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {t("help.introduction.welcome.quickLinks.title")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href={`/${locale}/help/introduction/quick-start`}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-4 transition-colors hover:border-[#80018a]/30 hover:bg-[#80018a]/5"
            >
              <svg
                className="h-5 w-5 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              <span className="text-sm font-medium text-gray-900">
                {t("help.introduction.welcome.quickLinks.quickStart")}
              </span>
            </Link>
            <Link
              href={`/${locale}/help/introduction/glossary`}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-4 transition-colors hover:border-[#80018a]/30 hover:bg-[#80018a]/5"
            >
              <svg
                className="h-5 w-5 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              <span className="text-sm font-medium text-gray-900">
                {t("help.introduction.welcome.quickLinks.glossary")}
              </span>
            </Link>
            <Link
              href={`/${locale}/help/scheduler/troubleshooting/faq`}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-4 transition-colors hover:border-[#80018a]/30 hover:bg-[#80018a]/5"
            >
              <svg
                className="h-5 w-5 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm font-medium text-gray-900">
                {t("help.introduction.welcome.quickLinks.faq")}
              </span>
            </Link>
          </div>
        </section>

        {/* Need More Help */}
        <Callout variant="tip" title={t("help.introduction.welcome.needMoreHelp.title")}>
          <p>
            {t("help.introduction.welcome.needMoreHelp.description")}{" "}
            <a href="mailto:support@crocova.com" className="font-medium text-green-700 underline">
              support@crocova.com
            </a>
          </p>
        </Callout>
      </div>
    </div>
  )
}
