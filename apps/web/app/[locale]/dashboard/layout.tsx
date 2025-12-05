"use client"

import {
  Sidebar,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_WIDTH,
} from "@/components/ui-v3/organisms/sidebar"
import { SidebarProvider, useSidebar } from "@/contexts/sidebar"
import { useRequireAuth } from "@/hooks/use-require-auth"

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar()

  return (
    <main
      className="min-h-screen transition-all duration-300"
      style={{ marginLeft: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH }}
    >
      {children}
    </main>
  )
}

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
    <SidebarProvider>
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <DashboardContent>{children}</DashboardContent>
      </div>
    </SidebarProvider>
  )
}
