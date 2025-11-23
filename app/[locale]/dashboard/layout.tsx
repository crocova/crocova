"use client"

import { DashboardHeader } from "@/components/ui-v3/organisms/dashboard-header"
import { useRequireAuth } from "@/hooks/use-require-auth"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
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
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-purple-50/40 via-white to-white">
      <DashboardHeader />
      <main className="flex-1">{children}</main>
    </div>
  )
}
