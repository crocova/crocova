"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth"
import { apiClient } from "@/lib/api/client"
import { Logo } from "@/components/ui-v3/atoms/logo"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { Button } from "@/components/ui-v3/atoms/button"
import { PageHeader } from "@/components/ui-v3/organisms/page-header"
import { SignInButton } from "@/components/auth/sign-in-button"
import { FiAlertCircle, FiCheckCircle, FiXCircle } from "react-icons/fi"
import { Suspense } from "react"

type PageState =
  | "loading"
  | "valid"
  | "invalid"
  | "email_mismatch"
  | "accepting"
  | "success"
  | "error"

interface InvitationData {
  email: string
  role: string
  organization: {
    id: string
    name: string
    slug: string
  }
}

function AcceptInvitationContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const locale = params?.locale as string
  const token = searchParams?.get("token")

  const { user, isLoading: authLoading, logout } = useAuth()

  const [pageState, setPageState] = useState<PageState>("loading")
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
          role: result.role,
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

  const formatRole = (role: string) => {
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
  }

  // Loading state
  if (pageState === "loading" || authLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-violet-600"></div>
              <p className="text-gray-600">Validating invitation...</p>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Invalid token
  if (pageState === "invalid") {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <FiXCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="space-y-2">
                <h1 className="font-primary text-2xl font-bold text-gray-900">
                  Invalid Invitation
                </h1>
                <p className="font-secondary text-sm text-gray-600">{errorMessage}</p>
              </div>
              <Button onClick={() => router.push(`/${locale}/auth/signin`)} className="w-full">
                Go to Sign In
              </Button>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Email mismatch
  if (pageState === "email_mismatch" && invitation) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <FiAlertCircle className="h-8 w-8 text-amber-600" />
              </div>
              <div className="space-y-2">
                <h1 className="font-primary text-2xl font-bold text-gray-900">Wrong Account</h1>
                <p className="font-secondary text-sm text-gray-600">
                  You&apos;re signed in as <strong>{user?.email}</strong>, but this invitation is
                  for <strong>{invitation.email}</strong>.
                </p>
              </div>
              <Button onClick={handleSignOut} variant="outline" className="w-full">
                Sign out and try again
              </Button>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Accepting state
  if (pageState === "accepting") {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-violet-600"></div>
              <p className="text-gray-600">Accepting invitation...</p>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Success state
  if (pageState === "success" && invitation) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <FiCheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="space-y-2">
                <h1 className="font-primary text-2xl font-bold text-gray-900">
                  Welcome to {invitation.organization.name}!
                </h1>
                <p className="font-secondary text-sm text-gray-600">
                  You&apos;ve successfully joined as a {formatRole(invitation.role)}. Redirecting to
                  dashboard...
                </p>
              </div>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Error state
  if (pageState === "error") {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <FiXCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="space-y-2">
                <h1 className="font-primary text-2xl font-bold text-gray-900">
                  Something went wrong
                </h1>
                <p className="font-secondary text-sm text-gray-600">{errorMessage}</p>
              </div>
              <Button onClick={() => validateToken()} className="w-full">
                Try Again
              </Button>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Valid invitation - show sign in (only when user is not authenticated)
  if (pageState === "valid" && invitation && !user) {
    const callbackUrl = `/${locale}/auth/accept-invitation?token=${token}`

    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-6 text-center">
              <Logo size="lg" />
              <div className="space-y-2">
                <h1 className="font-primary text-2xl font-bold text-gray-900">
                  You&apos;ve been invited!
                </h1>
                <p className="font-secondary text-sm text-gray-600">
                  Join <strong>{invitation.organization.name}</strong> as a{" "}
                  {formatRole(invitation.role)}
                </p>
              </div>
              <SignInButton callbackUrl={callbackUrl} locale={locale} className="w-full" />
              <p className="font-secondary text-xs text-gray-500">
                Sign in with <strong>{invitation.email}</strong> to accept this invitation
              </p>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Fallback loading state
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <PageHeader />
      <div className="flex flex-1 items-center justify-center px-4">
        <CardContainer className="w-full max-w-md">
          <div className="flex flex-col items-center space-y-4 text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-violet-600"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </CardContainer>
      </div>
    </div>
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
