"use client"

import { useState } from "react"
import { FcGoogle } from "react-icons/fc"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui-v3/atoms/button"
import { useAuth } from "@/contexts/auth"
import type { Locale } from "@/i18n/config"
import { setLocaleCookie } from "@/lib/cookies"
import { setLocalePreference } from "@/lib/user-preferences"

interface SignInButtonProps {
  readonly callbackUrl?: string
  readonly className?: string
  readonly size?: "sm" | "default" | "lg"
  readonly locale?: string
}

export function SignInButton({
  callbackUrl = "/dashboard",
  className,
  size = "lg",
  locale: localeProp,
}: SignInButtonProps) {
  const params = useParams()
  const currentLocale = (localeProp || params?.locale || "en") as Locale
  const { loginWithGoogle } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const handleSignIn = () => {
    try {
      setIsLoading(true)
      console.log("SignInButton: Starting Google OAuth flow")
      console.log("SignInButton: Current locale:", currentLocale)
      console.log("SignInButton: Callback URL:", callbackUrl)

      // Save locale preference before OAuth redirect
      // This ensures locale is preserved through the OAuth flow
      setLocalePreference(currentLocale)
      setLocaleCookie(currentLocale)

      // Store the callback URL to use after OAuth
      if (typeof window !== "undefined") {
        sessionStorage.setItem("authCallbackUrl", callbackUrl)
        sessionStorage.setItem("authLocale", currentLocale)
      }

      loginWithGoogle()
    } catch (error) {
      console.error("SignInButton: Error initiating Google login:", error)
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSignIn} size={size} className={className} disabled={isLoading}>
      {isLoading ? (
        <>
          <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-solid border-current border-t-transparent" />
          Redirecting...
        </>
      ) : (
        <>
          <FcGoogle className="mr-2 h-5 w-5" />
          Sign in with Google
        </>
      )}
    </Button>
  )
}
