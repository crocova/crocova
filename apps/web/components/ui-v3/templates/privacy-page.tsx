"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

import { PageFooter } from "../organisms/page-footer"
import { PageHeader } from "../organisms/page-header"

export function PrivacyPage() {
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
              {t("legal.privacy.title")}
            </h1>
            <p className="font-secondary mt-4 text-gray-600">
              {t("legal.privacy.lastUpdated")}: {t("legal.privacy.effectiveDate")}
            </p>
          </header>

          <div className="prose prose-gray font-secondary max-w-none">
            {/* Introduction */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.introduction.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.introduction.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.introduction.content2")}
              </p>
            </section>

            {/* Data Controller */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.controller.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.controller.content1")}
              </p>
              <div className="mt-4 rounded-lg bg-gray-50 p-4 text-gray-700">
                <p>
                  <strong>Crocova Inc.</strong>
                </p>
                <p className="mt-1">Email: privacy@crocova.com</p>
              </div>
            </section>

            {/* Information We Collect */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.collection.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.collection.intro")}
              </p>

              <h3 className="font-primary mt-6 text-xl font-semibold text-gray-800">
                {t("legal.privacy.sections.collection.personal.title")}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.collection.personal.item1")}</li>
                <li>{t("legal.privacy.sections.collection.personal.item2")}</li>
                <li>{t("legal.privacy.sections.collection.personal.item3")}</li>
                <li>{t("legal.privacy.sections.collection.personal.item4")}</li>
              </ul>

              <h3 className="font-primary mt-6 text-xl font-semibold text-gray-800">
                {t("legal.privacy.sections.collection.account.title")}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.collection.account.item1")}</li>
                <li>{t("legal.privacy.sections.collection.account.item2")}</li>
                <li>{t("legal.privacy.sections.collection.account.item3")}</li>
              </ul>

              <h3 className="font-primary mt-6 text-xl font-semibold text-gray-800">
                {t("legal.privacy.sections.collection.recruitment.title")}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.collection.recruitment.item1")}</li>
                <li>{t("legal.privacy.sections.collection.recruitment.item2")}</li>
                <li>{t("legal.privacy.sections.collection.recruitment.item3")}</li>
                <li>{t("legal.privacy.sections.collection.recruitment.item4")}</li>
              </ul>

              <h3 className="font-primary mt-6 text-xl font-semibold text-gray-800">
                {t("legal.privacy.sections.collection.technical.title")}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.collection.technical.item1")}</li>
                <li>{t("legal.privacy.sections.collection.technical.item2")}</li>
                <li>{t("legal.privacy.sections.collection.technical.item3")}</li>
                <li>{t("legal.privacy.sections.collection.technical.item4")}</li>
              </ul>
            </section>

            {/* How We Use Your Information */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.usage.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.usage.intro")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.usage.item1")}</li>
                <li>{t("legal.privacy.sections.usage.item2")}</li>
                <li>{t("legal.privacy.sections.usage.item3")}</li>
                <li>{t("legal.privacy.sections.usage.item4")}</li>
                <li>{t("legal.privacy.sections.usage.item5")}</li>
                <li>{t("legal.privacy.sections.usage.item6")}</li>
                <li>{t("legal.privacy.sections.usage.item7")}</li>
              </ul>
            </section>

            {/* AI Processing */}
            <section className="mb-10 rounded-lg border-l-4 border-[#a800b7] bg-purple-50 p-6">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.ai.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.ai.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.ai.item1")}</li>
                <li>{t("legal.privacy.sections.ai.item2")}</li>
                <li>{t("legal.privacy.sections.ai.item3")}</li>
              </ul>
              <p className="mt-4 font-medium text-gray-800">
                {t("legal.privacy.sections.ai.content2")}
              </p>
            </section>

            {/* Legal Basis (GDPR) */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.legalBasis.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.legalBasis.intro")}
              </p>
              <ul className="mt-4 list-disc space-y-3 pl-6 text-gray-700">
                <li>
                  <strong>{t("legal.privacy.sections.legalBasis.consent")}</strong>:{" "}
                  {t("legal.privacy.sections.legalBasis.consentDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.legalBasis.contract")}</strong>:{" "}
                  {t("legal.privacy.sections.legalBasis.contractDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.legalBasis.legitimate")}</strong>:{" "}
                  {t("legal.privacy.sections.legalBasis.legitimateDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.legalBasis.legal")}</strong>:{" "}
                  {t("legal.privacy.sections.legalBasis.legalDesc")}
                </li>
              </ul>
            </section>

            {/* Data Sharing */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.sharing.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.sharing.intro")}
              </p>
              <ul className="mt-4 list-disc space-y-3 pl-6 text-gray-700">
                <li>
                  <strong>{t("legal.privacy.sections.sharing.organization")}</strong>:{" "}
                  {t("legal.privacy.sections.sharing.organizationDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.sharing.processors")}</strong>:{" "}
                  {t("legal.privacy.sections.sharing.processorsDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.sharing.legal")}</strong>:{" "}
                  {t("legal.privacy.sections.sharing.legalDesc")}
                </li>
              </ul>
              <p className="mt-4 font-medium text-gray-800">
                {t("legal.privacy.sections.sharing.noSale")}
              </p>
            </section>

            {/* Third-Party Services */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.thirdParty.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.thirdParty.intro")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>
                  <strong>Google OAuth</strong>: {t("legal.privacy.sections.thirdParty.google")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.thirdParty.emailProvider")}</strong>:{" "}
                  {t("legal.privacy.sections.thirdParty.emailProviderDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.thirdParty.hosting")}</strong>:{" "}
                  {t("legal.privacy.sections.thirdParty.hostingDesc")}
                </li>
              </ul>
            </section>

            {/* Data Retention */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.retention.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.retention.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.retention.item1")}</li>
                <li>{t("legal.privacy.sections.retention.item2")}</li>
                <li>{t("legal.privacy.sections.retention.item3")}</li>
              </ul>
            </section>

            {/* Your Rights */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.rights.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.rights.intro")}
              </p>
              <ul className="mt-4 list-disc space-y-3 pl-6 text-gray-700">
                <li>
                  <strong>{t("legal.privacy.sections.rights.access")}</strong>:{" "}
                  {t("legal.privacy.sections.rights.accessDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.rights.rectification")}</strong>:{" "}
                  {t("legal.privacy.sections.rights.rectificationDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.rights.erasure")}</strong>:{" "}
                  {t("legal.privacy.sections.rights.erasureDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.rights.portability")}</strong>:{" "}
                  {t("legal.privacy.sections.rights.portabilityDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.rights.objection")}</strong>:{" "}
                  {t("legal.privacy.sections.rights.objectionDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.rights.withdraw")}</strong>:{" "}
                  {t("legal.privacy.sections.rights.withdrawDesc")}
                </li>
              </ul>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.rights.exercise")}
              </p>
            </section>

            {/* International Transfers */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.transfers.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.transfers.content1")}
              </p>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.transfers.content2")}
              </p>
            </section>

            {/* Security */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.security.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.security.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>{t("legal.privacy.sections.security.item1")}</li>
                <li>{t("legal.privacy.sections.security.item2")}</li>
                <li>{t("legal.privacy.sections.security.item3")}</li>
                <li>{t("legal.privacy.sections.security.item4")}</li>
              </ul>
            </section>

            {/* Cookies */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.cookies.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.cookies.content1")}
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
                <li>
                  <strong>{t("legal.privacy.sections.cookies.essential")}</strong>:{" "}
                  {t("legal.privacy.sections.cookies.essentialDesc")}
                </li>
                <li>
                  <strong>{t("legal.privacy.sections.cookies.functional")}</strong>:{" "}
                  {t("legal.privacy.sections.cookies.functionalDesc")}
                </li>
              </ul>
            </section>

            {/* Children's Privacy */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.children.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.children.content1")}
              </p>
            </section>

            {/* Changes to Policy */}
            <section className="mb-10">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.changes.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.changes.content1")}
              </p>
            </section>

            {/* Contact */}
            <section className="mb-10 rounded-lg bg-gray-50 p-6">
              <h2 className="font-primary text-2xl font-semibold text-gray-900">
                {t("legal.privacy.sections.contact.title")}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.contact.content1")}
              </p>
              <div className="mt-4 text-gray-700">
                <p>
                  <strong>{t("legal.privacy.sections.contact.dpo")}:</strong> privacy@crocova.com
                </p>
                <p className="mt-1">
                  <strong>{t("legal.privacy.sections.contact.general")}:</strong>{" "}
                  support@crocova.com
                </p>
              </div>
              <p className="mt-4 leading-relaxed text-gray-700">
                {t("legal.privacy.sections.contact.complaint")}
              </p>
            </section>

            {/* Link to Terms */}
            <section className="mb-10 border-t pt-8">
              <p className="text-gray-700">
                {t("legal.privacy.sections.terms.content")}{" "}
                <Link
                  href={`/${locale}/terms`}
                  className="text-[#a800b7] underline hover:text-[#8a0194]"
                >
                  {t("legal.privacy.sections.terms.link")}
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <PageFooter />
    </div>
  )
}
