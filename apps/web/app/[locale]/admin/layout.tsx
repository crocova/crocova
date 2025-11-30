"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  Sidebar,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_WIDTH,
} from "@/components/ui-v3/organisms/sidebar"
import { useAuth } from "@/contexts/auth"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const params = useParams()
  const locale = (params?.locale as string) || "en"
  const { user, isLoading } = useAuth()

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
