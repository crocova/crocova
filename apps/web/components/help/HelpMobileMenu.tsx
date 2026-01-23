"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

import { LanguageSwitcher } from "@/components/ui-v3/molecules/language-switcher"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { HelpSearchInput } from "./HelpSearchInput"
import { navigationConfig, sectionIcons } from "./navigation-config"

interface HelpMobileMenuProps {
  readonly isOpen: boolean
  readonly onClose: () => void
}

export function HelpMobileMenu({ isOpen, onClose }: HelpMobileMenuProps) {
  const t = useTranslations()
  const pathname = usePathname()
  const { locale } = useParams()

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="animate-in slide-in-from-left fixed inset-y-0 left-0 w-80 overflow-hidden bg-white shadow-xl duration-300">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between p-4">
            <Link
              href={`/${locale}/help`}
              className="text-lg font-semibold text-gray-900"
              onClick={onClose}
            >
              {t("help.common.header.helpCenter")}
            </Link>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <button
                onClick={onClose}
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                aria-label={t("help.common.header.closeMenu")}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
          {/* Search bar below header */}
          <div className="px-4 pb-4">
            <HelpSearchInput
              placeholder={t("help.common.header.searchPlaceholder")}
              variant="light"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="h-[calc(100%-140px)] space-y-6 overflow-y-auto p-4">
          {navigationConfig.map((section) => (
            <div key={section.titleKey}>
              <h3 className="font-primary mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-gray-100 text-gray-600">
                  {sectionIcons[section.iconKey]}
                </span>
                {t(section.titleKey)}
              </h3>
              <ul className="ml-3 space-y-0.5 border-l-2 border-gray-100 pl-4">
                {section.items.map((item) => {
                  const href = `/${locale}${item.path}`
                  const isActive = pathname === href
                  return (
                    <li key={item.path}>
                      <Link
                        href={href}
                        onClick={onClose}
                        className={cn(
                          "block rounded-sm px-3 py-1.5 text-sm transition-colors",
                          isActive
                            ? "-ml-[18px] border-l-2 border-[#80018a] bg-[#80018a]/10 pl-[14px] font-medium text-[#80018a]"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                      >
                        {t(item.titleKey)}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  )
}
