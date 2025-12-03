"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

import { PageFooter } from "../organisms/page-footer"
import { PageHeader } from "../organisms/page-header"

export function TermsPage() {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-6 py-16 sm:px-8 lg:px-12">
          <header className="mb-12">
            <h1 className="font-primary text-4xl font-bold text-gray-900">
              {t("legal.terms.title")}
            </h1>
            <p className="font-secondary mt-4 text-gray-600">
              {t("legal.terms.lastUpdated")}: {t("legal.terms.effectiveDate")}
            </p>
          </header>

          <div className="prose prose-gray font-secondary max-w-none">
            {/* Introduction */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.introduction.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.introduction.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.introduction.content2")}
              </p>
            </section>

            {/* Definitions */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.definitions.title")}
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-6 text-gray-700">
                <li>
                  <strong>{t("legal.terms.sections.definitions.service")}</strong>:{" "}
                  {t("legal.terms.sections.definitions.serviceDesc")}
                </li>
                <li>
                  <strong>{t("legal.terms.sections.definitions.user")}</strong>:{" "}
                  {t("legal.terms.sections.definitions.userDesc")}
                </li>
                <li>
                  <strong>{t("legal.terms.sections.definitions.organization")}</strong>:{" "}
                  {t("legal.terms.sections.definitions.organizationDesc")}
                </li>
                <li>
                  <strong>{t("legal.terms.sections.definitions.candidate")}</strong>:{" "}
                  {t("legal.terms.sections.definitions.candidateDesc")}
                </li>
                <li>
                  <strong>{t("legal.terms.sections.definitions.content")}</strong>:{" "}
                  {t("legal.terms.sections.definitions.contentDesc")}
                </li>
              </ul>
            </section>

            {/* Eligibility */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.eligibility.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.eligibility.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.eligibility.content2")}
              </p>
            </section>

            {/* Account Registration */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.account.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.account.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.terms.sections.account.item1")}</li>
                <li>{t("legal.terms.sections.account.item2")}</li>
                <li>{t("legal.terms.sections.account.item3")}</li>
                <li>{t("legal.terms.sections.account.item4")}</li>
              </ul>
            </section>

            {/* Service Description */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.services.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.services.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.terms.sections.services.item1")}</li>
                <li>{t("legal.terms.sections.services.item2")}</li>
                <li>{t("legal.terms.sections.services.item3")}</li>
                <li>{t("legal.terms.sections.services.item4")}</li>
                <li>{t("legal.terms.sections.services.item5")}</li>
              </ul>
            </section>

            {/* AI Services Disclaimer */}
            <section className="mb-10 rounded-lg border-l-4 border-[#a800b7] bg-purple-50 p-6">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.ai.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.ai.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.ai.content2")}
              </p>
              <p className="mt-4 font-medium text-gray-800">
                {t("legal.terms.sections.ai.content3")}
              </p>
            </section>

            {/* Acceptable Use */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.acceptableUse.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.acceptableUse.intro")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.terms.sections.acceptableUse.item1")}</li>
                <li>{t("legal.terms.sections.acceptableUse.item2")}</li>
                <li>{t("legal.terms.sections.acceptableUse.item3")}</li>
                <li>{t("legal.terms.sections.acceptableUse.item4")}</li>
                <li>{t("legal.terms.sections.acceptableUse.item5")}</li>
                <li>{t("legal.terms.sections.acceptableUse.item6")}</li>
                <li>{t("legal.terms.sections.acceptableUse.item7")}</li>
              </ul>
            </section>

            {/* User Responsibilities */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.responsibilities.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.responsibilities.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.terms.sections.responsibilities.item1")}</li>
                <li>{t("legal.terms.sections.responsibilities.item2")}</li>
                <li>{t("legal.terms.sections.responsibilities.item3")}</li>
                <li>{t("legal.terms.sections.responsibilities.item4")}</li>
              </ul>
            </section>

            {/* Intellectual Property */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.ip.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.ip.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.ip.content2")}
              </p>
            </section>

            {/* Data and Privacy */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.dataPrivacy.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.dataPrivacy.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.dataPrivacy.content2")}{" "}
                <Link
                  href={`/${locale}/privacy`}
                  className="text-[#a800b7] underline hover:text-[#8a0194]"
                >
                  {t("legal.terms.sections.dataPrivacy.privacyLink")}
                </Link>
                .
              </p>
            </section>

            {/* Subscription and Billing */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.billing.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.billing.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.terms.sections.billing.item1")}</li>
                <li>{t("legal.terms.sections.billing.item2")}</li>
                <li>{t("legal.terms.sections.billing.item3")}</li>
              </ul>
            </section>

            {/* Third-Party Services */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.thirdParty.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.thirdParty.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.terms.sections.thirdParty.item1")}</li>
                <li>{t("legal.terms.sections.thirdParty.item2")}</li>
              </ul>
            </section>

            {/* Limitation of Liability */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.liability.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.liability.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.liability.content2")}
              </p>
            </section>

            {/* Disclaimer of Warranties */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.disclaimer.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.disclaimer.content1")}
              </p>
            </section>

            {/* Indemnification */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.indemnification.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.indemnification.content1")}
              </p>
            </section>

            {/* Termination */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.termination.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.termination.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.termination.content2")}
              </p>
            </section>

            {/* Changes to Terms */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.changes.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.changes.content1")}
              </p>
            </section>

            {/* Governing Law */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.governing.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.governing.content1")}
              </p>
            </section>

            {/* Severability */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.severability.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.severability.content1")}
              </p>
            </section>

            {/* Contact */}
            <section className="mb-10 rounded-lg bg-gray-50 p-6">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.terms.sections.contact.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.terms.sections.contact.content1")}
              </p>
              <div className="mt-4 text-gray-700">
                <p>
                  <strong>Email:</strong> legal@crocova.com
                </p>
                <p className="mt-1">
                  <strong>{t("legal.terms.sections.contact.address")}:</strong> Crocova Inc.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
      <PageFooter />
    </div>
  )
}
