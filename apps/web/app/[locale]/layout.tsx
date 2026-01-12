import { notFound } from "next/navigation"

import { LocaleSyncProvider } from "@/components/providers/locale-sync-provider"
import { ToastContainer } from "@/components/ui-v3/molecules/toast-container"
import { AuthProvider } from "@/contexts/auth"
import { NotificationProvider } from "@/contexts/notification"
import { OrganizationProvider } from "@/contexts/organization"
import { locales, type Locale } from "@/i18n/config"
import { I18nProvider } from "@/lib/i18n"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  readonly children: React.ReactNode
  readonly params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Validate locale
  if (!locales.includes(locale as Locale)) {
    notFound()
  }

  return (
    <I18nProvider locale={locale as Locale}>
      <LocaleSyncProvider>
        <NotificationProvider>
          <AuthProvider>
            <OrganizationProvider>{children}</OrganizationProvider>
          </AuthProvider>
          <ToastContainer />
        </NotificationProvider>
      </LocaleSyncProvider>
    </I18nProvider>
  )
}
