"use client"

import { Suspense, useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import {
  AcceptInvitationTemplate,
  type AcceptInvitationPageState,
  type InvitationData,
} from "@/components/ui-v3/templates/accept-invitation-template"
import { useAuth } from "@/contexts/auth"
import { apiClient } from "@/lib/api/client"

function AcceptInvitationContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const locale = params?.locale as string
  const token = searchParams?.get("token")

  const { user, isLoading: authLoading, logout } = useAuth()

  const [pageState, setPageState] = useState<AcceptInvitationPageState>("loading")
  const [invitation, setInvitation] = useState<InvitationData | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>("")

  // Validate token on mount
  useEffect(() => {
    if (!token) {
      setPageState("invalid")
      setErrorMessage("No invitation token provided.")
      return
    }

    validateToken()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  // Handle authenticated user - auto accept or show mismatch
  useEffect(() => {
    if (authLoading || pageState !== "valid" || !invitation) return

    if (user) {
      if (user.email === invitation.email) {
        // Email matches - auto accept
        acceptInvitation()
      } else {
        // Email mismatch
        setPageState("email_mismatch")
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, pageState, invitation])

  const validateToken = async () => {
    if (!token) return

    try {
      const result = await apiClient.validateOrganizationInvitation(token)

      if (result.valid && result.organization) {
        setInvitation({
          email: result.email,
          roleName: result.customRole?.name || "Member",
          organization: result.organization,
        })
        setPageState("valid")
      } else if (!result.valid) {
        setPageState("invalid")
        setErrorMessage("This invitation is no longer valid.")
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      setPageState("invalid")
      const message = error?.message || "Failed to validate invitation."

      // Parse specific error messages
      if (message.includes("expired")) {
        setErrorMessage("This invitation has expired. Please ask for a new one.")
      } else if (message.includes("accepted")) {
        setErrorMessage("This invitation has already been accepted.")
      } else if (message.includes("revoked")) {
        setErrorMessage("This invitation has been revoked.")
      } else {
        setErrorMessage("This invitation link is invalid or has already been used.")
      }
    }
  }

  const acceptInvitation = async () => {
    if (!token) return

    setPageState("accepting")

    try {
      await apiClient.acceptOrganizationInvitation(token)
      setPageState("success")

      // Redirect to dashboard after short delay
      setTimeout(() => {
        router.push(`/${locale}/dashboard`)
      }, 1500)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      setPageState("error")
      setErrorMessage(error?.message || "Failed to accept invitation. Please try again.")
    }
  }

  const handleSignOut = async () => {
    await logout()
    // Page will re-render with user = null, showing the sign in button
    setPageState("valid")
  }

  const handleNavigateToSignIn = () => {
    router.push(`/${locale}/auth/signin`)
  }

  // Show loading state while auth is loading
  const effectivePageState = authLoading ? "loading" : pageState

  return (
    <AcceptInvitationTemplate
      pageState={effectivePageState}
      invitation={invitation}
      errorMessage={errorMessage}
      userEmail={user?.email}
      locale={locale}
      token={token}
      onSignOut={handleSignOut}
      onRetry={validateToken}
      onNavigateToSignIn={handleNavigateToSignIn}
    />
  )
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-violet-600"></div>
        </div>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  )
}
