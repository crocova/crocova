"use client"

import { DashboardHelpWidget, HelpSearchModal, HelpSearchProvider } from "@/components/help-search"
import { TOP_NAV_HEIGHT, TopNavigation } from "@/components/ui-v3/organisms/top-navigation"
import { NavigationGuardProvider } from "@/contexts/navigation-guard"
import { useRequireAuth } from "@/hooks/use-require-auth"

export default function DashboardLayout({ children }: { readonly children: React.ReactNode }) {
  // Protect all dashboard pages - auto-redirect if not authenticated
  const { isLoading } = useRequireAuth()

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

  return (
    <NavigationGuardProvider>
      <HelpSearchProvider>
        <div className="min-h-screen bg-gray-50">
          <TopNavigation />
          <main style={{ paddingTop: TOP_NAV_HEIGHT }}>{children}</main>

          {/* Help Widget */}
          <DashboardHelpWidget />

          {/* Search Modal */}
          <HelpSearchModal />
        </div>
      </HelpSearchProvider>
    </NavigationGuardProvider>
  )
}
