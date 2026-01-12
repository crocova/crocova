"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import type { UserDto } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

interface AuthContextType {
  user: UserDto | null
  isLoading: boolean
  error: string | null
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  loginWithGoogle: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { readonly children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const notify = useNotification()
  const t = useTranslations()

  // Check for existing session on mount
  useEffect(() => {
    checkAuth()
  }, [])

  // Handle OAuth callback
  useEffect(() => {
    const handleCallback = async () => {
      // Check if we're on any callback path (with or without locale)
      const path = window.location.pathname
      const isCallbackPath = path.endsWith("/auth/callback") || path.includes("/auth/callback")

      if (isCallbackPath) {
        const params = new URLSearchParams(window.location.search)

        try {
          const result = await apiClient.handleOAuthCallback(params)

          if (result) {
            setUser(result.user)

            // Get stored callback URL and locale
            const callbackUrl = sessionStorage.getItem("authCallbackUrl") || "/dashboard"
            const locale = sessionStorage.getItem("authLocale") || "en"

            // Clean up session storage
            sessionStorage.removeItem("authCallbackUrl")
            sessionStorage.removeItem("authLocale")

            // Redirect with locale
            const redirectUrl =
              callbackUrl.startsWith("/") && !callbackUrl.startsWith(`/${locale}/`)
                ? `/${locale}${callbackUrl}`
                : callbackUrl

            router.push(redirectUrl)
          } else {
            throw new Error("No tokens received")
          }
        } catch (err) {
          console.error("OAuth callback error:", err)
          setError("Failed to authenticate with Google")

          // Try to get locale from storage or URL
          const locale = sessionStorage.getItem("authLocale") || path.split("/")[1] || "en"

          router.push(`/${locale}/auth/signin`)
        }
      }
    }

    handleCallback()
  }, [router])

  const checkAuth = async () => {
    try {
      setIsLoading(true)
      const user = await apiClient.getProfile()
      setUser(user)
    } catch {
      // User is not authenticated
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      setIsLoading(true)
      await apiClient.logout()
      setUser(null)
      router.push("/")
    } catch (err) {
      console.error("Logout failed:", err)
      notify.error(t("notifications.signOutFailed"))
    } finally {
      setIsLoading(false)
    }
  }

  const refreshUser = async () => {
    await checkAuth()
  }

  const loginWithGoogle = () => {
    apiClient.initiateGoogleLogin()
  }

  const value = {
    user,
    isLoading,
    error,
    logout,
    refreshUser,
    loginWithGoogle,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

// Protected route component
export function ProtectedRoute({ children }: { readonly children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/signin")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="border-primary h-12 w-12 animate-spin rounded-full border-t-2 border-b-2"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}

// Admin-only route component
export function AdminRoute({ children }: { readonly children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "ADMIN")) {
      router.push("/auth/unauthorized")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="border-primary h-12 w-12 animate-spin rounded-full border-t-2 border-b-2"></div>
      </div>
    )
  }

  if (!user || user.role !== "ADMIN") {
    return null
  }

  return <>{children}</>
}
