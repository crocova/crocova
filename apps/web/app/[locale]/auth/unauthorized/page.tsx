import { UnauthorizedPage } from "@/components/ui-v3/templates/unauthorized-page"

type Locale = "en" | "es" | "pt-BR"

interface PageProps {
  readonly params: { locale: Locale }
}

export default async function Unauthorized({ params }: PageProps) {
  const { locale } = await params

  // Dynamic import to ensure fresh data
  const messages = await import(`@/locales/${locale}/messages.json`)
  const t = messages.default

  return (
    <UnauthorizedPage
      translations={{
        title: t.auth?.unauthorized?.title || "Access Denied",
        message: t.auth?.unauthorized?.message || "You don't have permission to access this page.",
        backToHome: t.common?.backToHome || "Back to Home",
      }}
      locale={locale}
    />
  )
}
