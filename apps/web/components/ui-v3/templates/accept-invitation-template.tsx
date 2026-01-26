"use client"

import { FiAlertCircle, FiCheckCircle, FiXCircle } from "react-icons/fi"

import { SignInButton } from "@/components/auth/sign-in-button"
import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"
import { PageHeader } from "../organisms/page-header"

export type AcceptInvitationPageState =
  | "loading"
  | "valid"
  | "invalid"
  | "email_mismatch"
  | "accepting"
  | "success"
  | "error"

export interface InvitationData {
  email: string
  roleName: string
  organization: {
    id: string
    name: string
    slug: string
  }
}

interface AcceptInvitationTemplateProps {
  readonly pageState: AcceptInvitationPageState
  readonly invitation: InvitationData | null
  readonly errorMessage: string
  readonly userEmail: string | undefined
  readonly locale: string
  readonly token: string | null
  readonly onSignOut: () => void
  readonly onRetry: () => void
  readonly onNavigateToSignIn: () => void
}

export function AcceptInvitationTemplate({
  pageState,
  invitation,
  errorMessage,
  userEmail,
  locale,
  token,
  onSignOut,
  onRetry,
  onNavigateToSignIn,
}: AcceptInvitationTemplateProps) {
  const t = useTranslations()

  const formatRole = (role: string) => {
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
  }

  // Loading state
  if (pageState === "loading") {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-violet-600"></div>
              <p className="text-gray-600">{t("invitations.validating")}</p>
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
                <Heading level={1} size="xl">
                  {t("invitations.invalidTitle")}
                </Heading>
                <p className="font-secondary text-sm text-gray-600">{errorMessage}</p>
              </div>
              <Button onClick={onNavigateToSignIn} className="w-full">
                {t("invitations.goToSignIn")}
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
                <Heading level={1} size="xl">
                  {t("invitations.wrongAccount")}
                </Heading>
                <p className="font-secondary text-sm text-gray-600">
                  {t("invitations.wrongAccountDescription", {
                    currentEmail: userEmail || "",
                    invitedEmail: invitation.email,
                  })}
                </p>
              </div>
              <Button onClick={onSignOut} variant="outline" className="w-full">
                {t("invitations.signOutAndTryAgain")}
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
              <p className="text-gray-600">{t("invitations.accepting")}</p>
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
                <Heading level={1} size="xl">
                  {t("invitations.welcomeTo", { organization: invitation.organization.name })}
                </Heading>
                <p className="font-secondary text-sm text-gray-600">
                  {t("invitations.successDescription", { role: formatRole(invitation.roleName) })}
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
                <Heading level={1} size="xl">
                  {t("invitations.errorTitle")}
                </Heading>
                <p className="font-secondary text-sm text-gray-600">{errorMessage}</p>
              </div>
              <Button onClick={onRetry} className="w-full">
                {t("common.tryAgain")}
              </Button>
            </div>
          </CardContainer>
        </div>
      </div>
    )
  }

  // Valid invitation - show sign in (only when user is not authenticated)
  if (pageState === "valid" && invitation) {
    const callbackUrl = `/${locale}/auth/accept-invitation?token=${token}`

    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <PageHeader />
        <div className="flex flex-1 items-center justify-center px-4">
          <CardContainer className="w-full max-w-md">
            <div className="flex flex-col items-center space-y-6 text-center">
              <Logo size="lg" />
              <div className="space-y-2">
                <Heading level={1} size="xl">
                  {t("invitations.youveBeenInvited")}
                </Heading>
                <p className="font-secondary text-sm text-gray-600">
                  {t("invitations.joinAs", {
                    organization: invitation.organization.name,
                    role: formatRole(invitation.roleName),
                  })}
                </p>
              </div>
              <SignInButton callbackUrl={callbackUrl} locale={locale} className="w-full" />
              <p className="font-secondary text-xs text-gray-500">
                {t("invitations.signInWith", { email: invitation.email })}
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
            <p className="text-gray-600">{t("common.loading")}</p>
          </div>
        </CardContainer>
      </div>
    </div>
  )
}
