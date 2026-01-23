"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

import { Logo } from "@/components/ui-v3/atoms/logo"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { navigationConfig, sectionIcons } from "./navigation-config"

export function HelpSidebar() {
  const t = useTranslations()
  const pathname = usePathname()
  const { locale } = useParams()

  // Find which section contains the active page
  const activeSectionKey = useMemo(() => {
    for (const section of navigationConfig) {
      if (section.items.some((item) => pathname === `/${locale}${item.path}`)) {
        return section.titleKey
      }
    }
    return null
  }, [pathname, locale])

  // Track expanded sections
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    // Start with first section + active section expanded
    const initial = new Set<string>()
    initial.add(navigationConfig[0].titleKey)
    if (activeSectionKey) initial.add(activeSectionKey)
    return initial
  })

  // Auto-expand when navigating to new section
  useEffect(() => {
    if (activeSectionKey && !expandedSections.has(activeSectionKey)) {
      setExpandedSections((prev) => new Set([...prev, activeSectionKey]))
    }
  }, [activeSectionKey, expandedSections])

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  const allExpanded = expandedSections.size === navigationConfig.length

  const toggleAll = () => {
    if (allExpanded) {
      // Collapse all (but keep active section expanded)
      setExpandedSections(new Set(activeSectionKey ? [activeSectionKey] : []))
    } else {
      // Expand all
      setExpandedSections(new Set(navigationConfig.map((s) => s.titleKey)))
    }
  }

  return (
    <nav className="flex h-full flex-col">
      {/* Header - sticky at top */}
      <div className="sticky top-0 z-10 flex items-center justify-center gap-3 border-b border-gray-100 bg-white px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#8a0194] to-[#6a0174] p-1">
          <Logo size="sm" className="brightness-0 invert" />
        </div>
        <div>
          <div className="font-primary text-sm font-semibold text-gray-900">
            {t("help.common.header.helpCenter")}
          </div>
          <div className="text-xs text-gray-500">Documentation</div>
        </div>
      </div>

      {/* Expand/Collapse All */}
      <div className="flex justify-end border-b border-gray-100 px-3 py-2">
        <button
          onClick={toggleAll}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
        >
          {allExpanded ? (
            <>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 15l7-7 7 7"
                />
              </svg>
              {t("help.common.navigation.collapseAll")}
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
              {t("help.common.navigation.expandAll")}
            </>
          )}
        </button>
      </div>

      {/* Sections - scrollable */}
      <div className="flex-1 space-y-1 overflow-y-auto px-3 pt-3 pb-12">
        {navigationConfig.map((section) => {
          const isExpanded = expandedSections.has(section.titleKey)
          const hasActiveItem = section.items.some((item) => pathname === `/${locale}${item.path}`)

          return (
            <div key={section.titleKey}>
              {/* Section header (clickable) */}
              <button
                onClick={() => toggleSection(section.titleKey)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors",
                  hasActiveItem ? "bg-[#80018a]/5 text-[#80018a]" : "text-gray-700 hover:bg-gray-50"
                )}
              >
                {/* Chevron */}
                <svg
                  className={cn(
                    "h-4 w-4 flex-shrink-0 text-gray-400 transition-transform duration-200",
                    isExpanded && "rotate-90"
                  )}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>

                {/* Icon */}
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded",
                    hasActiveItem ? "bg-[#80018a]/10 text-[#80018a]" : "bg-gray-100 text-gray-500"
                  )}
                >
                  {sectionIcons[section.iconKey]}
                </span>

                {/* Title */}
                <span className="flex-1 truncate text-sm font-medium">{t(section.titleKey)}</span>

                {/* Count badge (when collapsed) */}
                {!isExpanded && (
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                    {section.items.length}
                  </span>
                )}
              </button>

              {/* Items (collapsible) */}
              <div
                className={cn(
                  "overflow-hidden transition-all duration-200",
                  isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                )}
              >
                <ul className="mt-1 ml-5 space-y-0.5 border-l-2 border-gray-100 pl-4">
                  {section.items.map((item) => {
                    const href = `/${locale}${item.path}`
                    const isActive = pathname === href

                    return (
                      <li key={item.path}>
                        <Link
                          href={href}
                          className={cn(
                            "block rounded px-3 py-1.5 text-sm transition-colors",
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
            </div>
          )
        })}
      </div>
    </nav>
  )
}
