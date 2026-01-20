"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

import { TOP_NAV_HEIGHT, TopNavigation } from "@/components/ui-v3/organisms/top-navigation"
import { useAuth } from "@/contexts/auth"
import { NavigationGuardProvider } from "@/contexts/navigation-guard"

export default function SuperadminLayout({ children }: { readonly children: React.ReactNode }) {
  const router = useRouter()
  const params = useParams()
  const locale = (params?.locale as string) || "en"
  const { user, isLoading } = useAuth()

  // Redirect non-superadmins to dashboard
  useEffect(() => {
    if (!isLoading && user && user.role !== "SUPERADMIN") {
      router.push(`/${locale}/dashboard`)
    }
  }, [user, isLoading, router, locale])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent"></div>
        </div>
      </div>
    )
  }

  // Don't render if not superadmin
  if (!user || user.role !== "SUPERADMIN") {
    return null
  }

  return (
    <NavigationGuardProvider>
      <div className="min-h-screen bg-gray-50">
        <TopNavigation />
        <main style={{ paddingTop: TOP_NAV_HEIGHT }}>{children}</main>
      </div>
    </NavigationGuardProvider>
  )
}
