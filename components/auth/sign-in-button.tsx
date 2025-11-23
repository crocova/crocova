"use client"

import { signIn } from "next-auth/react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui-v3/atoms/button"
import { FcGoogle } from "react-icons/fc"
import { setLocaleCookie } from "@/lib/cookies"
import { setLocalePreference } from "@/lib/user-preferences"
import type { Locale } from "@/i18n/config"

interface SignInButtonProps {
  callbackUrl?: string
  className?: string
  size?: "sm" | "default" | "lg"
  locale?: string
}

export function SignInButton({
  callbackUrl = "/dashboard",
  className,
  size = "lg",
  locale: localeProp,
}: SignInButtonProps) {
  const params = useParams()
  const currentLocale = (localeProp || params?.locale || "en") as Locale

  const handleSignIn = () => {
    // Save locale preference before OAuth redirect
    // This ensures locale is preserved through the OAuth flow
    setLocalePreference(currentLocale)
    setLocaleCookie(currentLocale)

    // Build locale-aware callback URL
    // Check if callbackUrl already has locale prefix to avoid double-prefixing
    const hasLocalePrefix = callbackUrl.startsWith(`/${currentLocale}/`)
    const localeAwareCallbackUrl =
      callbackUrl.startsWith("/") && !hasLocalePrefix
        ? `/${currentLocale}${callbackUrl}`
        : callbackUrl

    signIn("google", { callbackUrl: localeAwareCallbackUrl })
  }

  return (
    <Button onClick={handleSignIn} size={size} className={className}>
      <FcGoogle className="mr-2 h-5 w-5" />
      Sign in with Google
    </Button>
  )
}
