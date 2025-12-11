"use client"

import { format } from "date-fns"

import { SignInButton } from "@/components/auth/sign-in-button"

import { Heading } from "../atoms/heading"
import { Logo } from "../atoms/logo"
import { CardContainer } from "../molecules/card-container"

interface AcceptInvitationPageProps {
  readonly invitation: {
    inviterName: string
    role: string
    message?: string | null
    expiresAt: Date
  }
  readonly translations: {
    title: string
    fromLabel: string
    roleLabel: string
    messageLabel: string
    expiresLabel: string
    acceptButton: string
  }
  readonly locale?: string
}

export function AcceptInvitationPage({
  invitation,
  translations,
  locale,
}: AcceptInvitationPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <CardContainer className="w-full max-w-md">
        <div className="flex flex-col items-center space-y-6 text-center">
          <Logo size="lg" />

          <div className="space-y-2">
            <Heading level={1} size="xl">
              {translations.title}
            </Heading>
          </div>

          <div className="w-full space-y-4 rounded-xl bg-purple-50 p-4 text-left">
            <div>
              <p className="font-secondary text-xs font-medium text-gray-500">
                {translations.fromLabel}
              </p>
              <p className="font-primary text-sm font-medium text-gray-900">
                {invitation.inviterName}
              </p>
            </div>

            <div>
              <p className="font-secondary text-xs font-medium text-gray-500">
                {translations.roleLabel}
              </p>
              <p className="font-primary text-sm font-medium text-gray-900">{invitation.role}</p>
            </div>

            {invitation.message && (
              <div>
                <p className="font-secondary text-xs font-medium text-gray-500">
                  {translations.messageLabel}
                </p>
                <p className="font-secondary text-sm text-gray-700 italic">
                  &ldquo;{invitation.message}&rdquo;
                </p>
              </div>
            )}

            <div>
              <p className="font-secondary text-xs font-medium text-gray-500">
                {translations.expiresLabel}
              </p>
              <p className="font-secondary text-sm text-gray-700">
                {format(invitation.expiresAt, "PPP")}
              </p>
            </div>
          </div>

          <SignInButton callbackUrl="/dashboard" locale={locale} className="w-full" />
        </div>
      </CardContainer>
    </div>
  )
}
