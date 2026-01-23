"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

import type { UserRole } from "@crocova/types"

import { useAuth } from "@/contexts/auth"

interface UseRequireAuthOptions {
  /** Required role(s) to access the page */
  requiredRole?: UserRole | UserRole[]
  /** Redirect URL if not authenticated (default: /auth/signin) */
  redirectTo?: string
}

/**
 * Custom hook to require authentication for a page
 * Redirects to signin if not authenticated
 * Redirects to unauthorized if wrong role
 *
 * @example
 * // In a component
 * useRequireAuth() // Just require authentication
 * useRequireAuth({ requiredRole: 'ADMIN' }) // Require admin role
 */
export function useRequireAuth(options: UseRequireAuthOptions = {}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const locale = (params.locale as string) || "en"

  const { requiredRole, redirectTo } = options

  useEffect(() => {
    // Wait for auth to load
    if (isLoading) return

    // Not authenticated - redirect to signin
    if (!user) {
      const signinUrl = redirectTo || `/${locale}/auth/signin`
      const currentPath = window.location.pathname
      router.push(`${signinUrl}?callbackUrl=${encodeURIComponent(currentPath)}`)
      return
    }

    // Check if user is active
    if (user.status !== "ACTIVE") {
      router.push(`/${locale}/auth/unauthorized`)
      return
    }

    // Check role requirement
    if (requiredRole) {
      const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]

      // Cast to string for comparison since enum values are the same
      if (!requiredRoles.includes(user.role as UserRole)) {
        router.push(`/${locale}/auth/unauthorized`)
        return
      }
    }
  }, [user, isLoading, requiredRole, redirectTo, router, locale])

  function getStatus() {
    if (isLoading) return "loading"
    if (user) return "authenticated"
    return "unauthenticated"
  }

  return {
    user,
    status: getStatus(),
    isLoading,
    isAuthorized: !!user && user.status === "ACTIVE",
  }
}
