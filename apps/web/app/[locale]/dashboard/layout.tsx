"use client"

import { useEffect, useState } from "react"

import {
  Sidebar,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_WIDTH,
} from "@/components/ui-v3/organisms/sidebar"
import { useRequireAuth } from "@/hooks/use-require-auth"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Protect all dashboard pages - auto-redirect if not authenticated
  const { isLoading } = useRequireAuth()

  // Track sidebar collapsed state for main content margin
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    const checkCollapsed = () => {
      const saved = localStorage.getItem("sidebar-collapsed")
      if (saved) setSidebarCollapsed(JSON.parse(saved))
    }

    checkCollapsed()
    window.addEventListener("storage", checkCollapsed)
    return () => window.removeEventListener("storage", checkCollapsed)
  }, [])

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
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main
        className="min-h-screen transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH }}
      >
        {children}
      </main>
    </div>
  )
}
