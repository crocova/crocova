"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui-v3/atoms/button"
import { Logo } from "@/components/ui-v3/atoms/logo"
import { LanguageSwitcher } from "@/components/ui-v3/molecules/language-switcher"
import { useTranslations } from "@/lib/i18n"

import { HelpMobileMenu } from "./HelpMobileMenu"
import { HelpSearchInput } from "./HelpSearchInput"

export const HELP_NAV_HEIGHT = 48

export function HelpNavigation() {
  const t = useTranslations()
  const { locale } = useParams()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-50 h-12 border-b border-white/10 bg-gradient-to-r from-[#8a0194] to-[#7a0184]">
        <div className="flex h-full items-center">
          {/* Logo - matches dashboard style */}
          <Link href={`/${locale}/help`}>
            <div className="flex h-12 w-12 items-center justify-center bg-black/20">
              <Logo size="sm" />
            </div>
          </Link>

          {/* Nav Items + Right section */}
          <div className="flex flex-1 items-center justify-between px-4">
            {/* Left section: Mobile menu + Title */}
            <div className="flex items-center gap-3">
              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(true)}
                className="h-8 rounded-md p-1.5 text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
                aria-label={t("help.common.header.openMenu")}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </Button>
              {/* Help Center title - hidden on mobile */}
              <span className="font-primary hidden text-sm font-semibold text-white lg:block">
                {t("help.common.header.helpCenter")}
              </span>
            </div>

            {/* Center: Search bar - hidden on mobile */}
            <div className="mx-4 hidden max-w-md flex-1 sm:block">
              <HelpSearchInput placeholder={t("help.common.header.searchPlaceholder")} />
            </div>

            {/* Right section: Language + Back to Dashboard */}
            <div className="flex items-center gap-2">
              {/* Language switcher - hidden on xs */}
              <div className="hidden sm:block">
                <LanguageSwitcher variant="dark" />
              </div>

              {/* Back to Dashboard */}
              <Link
                href={`/${locale}`}
                className="flex items-center gap-1.5 rounded px-2 py-1 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                <span className="hidden sm:inline">{t("help.common.header.backToDashboard")}</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <HelpMobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  )
}
