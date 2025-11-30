import { notFound } from "next/navigation"

import { LocaleSyncProvider } from "@/components/providers/locale-sync-provider"
import { locales, type Locale } from "@/i18n/config"
import { I18nProvider } from "@/lib/i18n"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Validate locale
  if (!locales.includes(locale as Locale)) {
    notFound()
  }

  return (
    <I18nProvider locale={locale as Locale}>
      <LocaleSyncProvider>{children}</LocaleSyncProvider>
    </I18nProvider>
  )
}
