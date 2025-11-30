"use client"

import { useParams } from "next/navigation"

import { UserMenu } from "@/components/auth/user-menu"
import { useAuth } from "@/contexts/auth"

import { LanguageSwitcher } from "../atoms/language-switcher"
import { BrandIdentity } from "../molecules/brand-identity"

export function DashboardHeader() {
  const { user } = useAuth()
  const params = useParams()
  const locale = params?.locale as string

  // Show loading skeleton while session is loading
  if (!user) {
    return (
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-8 py-2">
          <div className="flex items-center justify-between">
            <BrandIdentity size="sm" href={`/${locale}/dashboard`} />
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="h-10 w-10 animate-pulse rounded-full bg-gray-200"></div>
            </div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-8 py-2">
        <div className="flex items-center justify-between">
          <BrandIdentity size="sm" href={`/${locale}/dashboard`} />
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <UserMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  )
}
