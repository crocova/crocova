import { ErrorPage } from "@/components/ui-v3/templates/error-page"

type Locale = "en" | "es" | "pt-BR"

interface PageProps {
  readonly params: { locale: Locale }
  readonly searchParams: { error?: string }
}

export default async function AuthError({ params, searchParams }: PageProps) {
  const { locale } = await params
  const { error = "Unknown" } = await searchParams

  // Dynamic import to ensure fresh data
  const messages = await import(`@/locales/${locale}/messages.json`)
  const t = messages.default

  const errorMessages: Record<string, string> = {
    NoInvitation: t.auth?.error?.noInvitation || "You don't have an invitation.",
    AccountNotActive: t.auth?.error?.accountNotActive || "Your account is not active.",
    InvalidInvitation: t.auth?.error?.invalidInvitation || "This invitation is invalid.",
    InvitationExpired: t.auth?.error?.invitationExpired || "This invitation has expired.",
    EmailMismatch: t.auth?.error?.emailMismatch || "Email mismatch.",
    InvitationAlreadyUsed:
      t.auth?.error?.invitationAlreadyUsed || "This invitation has already been used.",
  }

  return (
    <ErrorPage
      errorType={error}
      errorMessages={errorMessages}
      translations={{
        title: t.auth?.error?.title || "Something went wrong",
        backToSignIn: t.auth?.error?.backToSignIn || "Back to Sign In",
        backToHome: t.auth?.error?.backToHome || "Back to Home",
      }}
      locale={locale}
    />
  )
}
