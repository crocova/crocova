"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  Sidebar,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_WIDTH,
} from "@/components/ui-v3/organisms/sidebar"
import { useAuth } from "@/contexts/auth"
import { SidebarProvider, useSidebar } from "@/contexts/sidebar"

function AdminContent({ children }: { children: React.ReactNode }) {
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
    <SidebarProvider>
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <AdminContent>{children}</AdminContent>
      </div>
    </SidebarProvider>
  )
}
