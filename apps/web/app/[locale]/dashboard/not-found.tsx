"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

export default function DashboardNotFound() {
  const t = useTranslations()
  const { locale } = useParams()

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-12 text-center">
      {/* 404 Number */}
      <h1 className="font-primary text-8xl font-bold text-gray-200">404</h1>

      {/* Title */}
      <h2 className="font-primary mt-4 text-xl font-semibold text-gray-800">
        {t("dashboard.notFound.title")}
      </h2>

      {/* Subtitle */}
      <p className="font-secondary mt-2 max-w-md text-gray-500">
        {t("dashboard.notFound.subtitle")}
      </p>

      {/* Back to Dashboard Button */}
      <Link
        href={`/${locale}/dashboard`}
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#a800b7] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8a0194]"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        {t("dashboard.notFound.backButton")}
      </Link>
    </div>
  )
}
