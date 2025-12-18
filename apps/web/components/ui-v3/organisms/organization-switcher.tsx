"use client"

import { useEffect, useRef, useState } from "react"

import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { ChevronIcon } from "../atoms/icons"
import { Image } from "../atoms/image"

interface OrganizationSwitcherProps {
  readonly collapsed?: boolean
  readonly className?: string
}

export function OrganizationSwitcher({ collapsed, className }: OrganizationSwitcherProps) {
  const t = useTranslations()
  const { currentOrganization, organizations, switchOrganization, isLoading } = useOrganization()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSwitchOrg = async (orgId: string) => {
    if (orgId === currentOrganization?.id) {
      setIsOpen(false)
      return
    }

    try {
      await switchOrganization(orgId)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to switch organization:", error)
    }
  }

  // Show loading state
  if (isLoading && !currentOrganization) {
    return (
      <div className={className}>
        <div
          className={cn(
            "flex items-center gap-3 rounded-sm bg-gray-50/80 px-3 py-3",
            collapsed && "justify-center"
          )}
        >
          <div className="h-10 w-10 animate-pulse rounded-sm bg-gray-200" />
          {!collapsed && <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />}
        </div>
      </div>
    )
  }

  // No organization state - show contact admin message
  if (!currentOrganization) {
    return (
      <div className={cn("relative", className)} ref={dropdownRef}>
        <div
          className={cn(
            "flex h-auto w-full items-center gap-3 rounded-sm px-3 py-3",
            "bg-gray-50/80",
            "border border-gray-200/60",
            collapsed && "justify-center"
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-sm",
              "bg-gray-200 text-gray-500",
              collapsed ? "h-10 w-10" : "h-10 w-10"
            )}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-gray-600">
                {t("organization.noOrganization")}
              </p>
              <p className="text-xs text-gray-400">{t("organization.contactAdmin")}</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("relative", className)} ref={dropdownRef}>
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "group flex h-auto w-full items-center gap-3 rounded-sm px-3 py-3",
          "bg-white/60 hover:bg-white",
          "border border-gray-200/60",
          "shadow-sm hover:shadow-md",
          "transition-all duration-200",
          collapsed && "justify-center"
        )}
      >
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-sm text-sm font-bold",
            !currentOrganization.logo && "bg-gradient-to-br from-purple-500 to-[#a800b7]",
            "text-white shadow-md",
            "transition-transform duration-200 group-hover:scale-105",
            collapsed ? "h-10 w-10" : "h-10 w-10"
          )}
        >
          {currentOrganization.logo ? (
            <Image
              src={currentOrganization.logo}
              alt={currentOrganization.name}
              fill
              className="object-contain"
              sizes="40px"
            />
          ) : (
            currentOrganization.name.charAt(0).toUpperCase()
          )}
        </div>
        {!collapsed && (
          <div className="flex-1 overflow-hidden text-left">
            <p className="truncate text-sm font-semibold text-gray-900">
              {currentOrganization.name}
            </p>
            <p className="text-xs text-gray-500">{t("organization.label")}</p>
          </div>
        )}
        {!collapsed && (
          <ChevronIcon
            size="sm"
            direction={isOpen ? "up" : "down"}
            className="shrink-0 text-gray-400 transition-transform duration-200"
          />
        )}
      </Button>

      {/* Dropdown menu */}
      {isOpen && !collapsed && (
        <div
          className={cn(
            "absolute top-full right-0 left-0 z-50 mt-2",
            "rounded-sm py-2",
            "bg-white/95 backdrop-blur-xl",
            "border border-gray-200/60",
            "shadow-xl shadow-gray-200/50",
            "animate-in fade-in slide-in-from-top-2 duration-200"
          )}
        >
          {/* Organization list */}
          <div className="max-h-48 overflow-y-auto px-2">
            {organizations.map((org) => (
              <Button
                key={org.id}
                variant="ghost"
                onClick={() => handleSwitchOrg(org.id)}
                className={cn(
                  "group relative flex h-auto w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left",
                  "transition-all duration-200",
                  org.id === currentOrganization.id
                    ? [
                        "bg-purple-50/80",
                        "before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2",
                        "before:h-5 before:w-1 before:rounded-full before:bg-[#a800b7]",
                      ]
                    : "hover:translate-x-0.5 hover:bg-gray-50"
                )}
              >
                <div
                  className={cn(
                    "relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-sm text-xs font-bold",
                    "transition-all duration-200",
                    org.id === currentOrganization.id
                      ? !org.logo &&
                          "bg-gradient-to-br from-purple-500 to-[#a800b7] text-white shadow-sm"
                      : !org.logo &&
                          "bg-gray-100 text-gray-600 group-hover:scale-105 group-hover:bg-gray-200"
                  )}
                >
                  {org.logo ? (
                    <Image
                      src={org.logo}
                      alt={org.name}
                      fill
                      className="object-contain"
                      sizes="32px"
                    />
                  ) : (
                    org.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium text-gray-900">{org.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{org.userRole.toLowerCase()}</p>
                </div>
                {org.id === currentOrganization.id && (
                  <svg
                    className="h-4 w-4 text-[#a800b7]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
