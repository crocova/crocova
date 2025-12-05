"use client"

import { useEffect, useRef, useState } from "react"

import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { ChevronIcon } from "../atoms/icons"
import { Image } from "../atoms/image"
import { Input } from "../atoms/input"

interface OrganizationSwitcherProps {
  collapsed?: boolean
  className?: string
}

export function OrganizationSwitcher({ collapsed, className }: OrganizationSwitcherProps) {
  const t = useTranslations()
  const { currentOrganization, organizations, switchOrganization, isLoading, createOrganization } =
    useOrganization()
  const [isOpen, setIsOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [newOrgName, setNewOrgName] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setIsCreating(false)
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

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newOrgName.trim()) return

    try {
      await createOrganization(newOrgName.trim())
      setNewOrgName("")
      setIsCreating(false)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to create organization:", error)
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

  // No organization state
  if (!currentOrganization) {
    return (
      <div className={cn("relative", className)} ref={dropdownRef}>
        <Button
          variant="ghost"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex h-auto w-full items-center gap-3 rounded-sm px-3 py-3",
            "bg-purple-50/80 hover:bg-purple-100/80",
            "shadow-sm hover:shadow-md",
            "transition-all duration-200",
            collapsed && "justify-center"
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-sm",
              "bg-gradient-to-br from-purple-500 to-[#a800b7]",
              "text-white shadow-md",
              collapsed ? "h-10 w-10" : "h-10 w-10"
            )}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-purple-900">{t("organization.create")}</p>
            </div>
          )}
        </Button>

        {/* Create organization dropdown */}
        {isOpen && !collapsed && (
          <div
            className={cn(
              "absolute top-full right-0 left-0 z-50 mt-2",
              "rounded-sm p-4",
              "bg-white/95 backdrop-blur-xl",
              "border border-gray-200/60",
              "shadow-xl shadow-gray-200/50"
            )}
          >
            <Form onSubmit={handleCreateOrg} spacing="sm">
              <Input
                type="text"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder={t("organization.namePlaceholder")}
                autoFocus
              />
              <Button type="submit" disabled={!newOrgName.trim()} className="w-full">
                {t("common.create")}
              </Button>
            </Form>
          </div>
        )}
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

      {/* Premium Dropdown menu */}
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

          {/* Divider */}
          <div className="my-2 border-t border-gray-100" />

          {/* Create new organization */}
          <div className="px-2">
            {!isCreating ? (
              <Button
                variant="ghost"
                onClick={() => setIsCreating(true)}
                className={cn(
                  "group flex h-auto w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left",
                  "transition-all duration-200",
                  "hover:translate-x-0.5 hover:bg-gray-50"
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm",
                    "bg-gray-100 text-gray-500",
                    "transition-all duration-200 group-hover:scale-105 group-hover:bg-gray-200"
                  )}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {t("organization.create")}
                </span>
              </Button>
            ) : (
              <Form onSubmit={handleCreateOrg} className="px-1 py-1" spacing="sm">
                <Input
                  type="text"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder={t("organization.namePlaceholder")}
                  autoFocus
                />
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsCreating(false)
                      setNewOrgName("")
                    }}
                    className="flex-1"
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" size="sm" disabled={!newOrgName.trim()} className="flex-1">
                    {t("common.create")}
                  </Button>
                </div>
              </Form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
