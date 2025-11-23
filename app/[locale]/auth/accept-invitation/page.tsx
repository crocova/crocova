import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { AcceptInvitationPage } from "@/components/ui-v3/templates/accept-invitation-page"

type Locale = "en" | "es" | "pt-BR"

interface PageProps {
  params: { locale: Locale }
  searchParams: { token?: string }
}

export default async function AcceptInvitation({ params, searchParams }: PageProps) {
  const { locale } = await params
  const { token } = await searchParams

  // Dynamic import to ensure fresh data
  const messages = await import(`@/locales/${locale}/messages.json`)
  const t = messages.default

  // Validate token presence
  if (!token) {
    redirect(`/${locale}/auth/error?error=InvalidInvitation`)
  }

  // Fetch invitation from database
  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: {
      inviter: {
        select: { name: true, email: true },
      },
    },
  })

  // Validate invitation exists
  if (!invitation) {
    redirect(`/${locale}/auth/error?error=InvalidInvitation`)
  }

  // Validate invitation not expired
  if (invitation.expiresAt < new Date()) {
    redirect(`/${locale}/auth/error?error=InvitationExpired`)
  }

  // Validate invitation not already used
  if (invitation.status !== "PENDING") {
    redirect(`/${locale}/auth/error?error=InvitationAlreadyUsed`)
  }

  // Store token in cookie for OAuth callback
  // Note: This is a simplified approach. In production, use more secure session storage

  const inviterName = invitation.inviter?.name || invitation.inviter?.email || "Administrator"

  return (
    <AcceptInvitationPage
      invitation={{
        inviterName,
        role: invitation.role,
        message: invitation.message,
        expiresAt: invitation.expiresAt,
      }}
      translations={{
        title: t.auth?.acceptInvitation?.title || "You've been invited!",
        fromLabel: t.auth?.acceptInvitation?.fromLabel || "Invited by",
        roleLabel: t.auth?.acceptInvitation?.roleLabel || "Role",
        messageLabel: t.auth?.acceptInvitation?.messageLabel || "Message",
        expiresLabel: t.auth?.acceptInvitation?.expiresLabel || "Expires",
        acceptButton: t.auth?.acceptInvitation?.acceptButton || "Accept & Sign in with Google",
      }}
      locale={locale}
    />
  )
}
