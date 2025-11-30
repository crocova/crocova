"use client"

import { useEffect, useRef, useState } from "react"

import { useOrganization } from "@/contexts/organization"
import { cn } from "@/lib/utils"

interface OrganizationSwitcherProps {
  collapsed?: boolean
  className?: string
}

export function OrganizationSwitcher({ collapsed, className }: OrganizationSwitcherProps) {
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
      <div className={cn("px-3", className)}>
        <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-200" />
          {!collapsed && <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />}
        </div>
      </div>
    )
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className={cn("px-3", className)} ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg bg-purple-50 px-3 py-2.5 transition-colors hover:bg-purple-100",
            collapsed && "justify-center px-2"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#a800b7]">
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
              <p className="text-sm font-medium text-purple-900">Create Organization</p>
            </div>
          )}
        </button>

        {/* Create organization dropdown */}
        {isOpen && !collapsed && (
          <div className="absolute top-full right-3 left-3 z-50 mt-1 rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
            <form onSubmit={handleCreateOrg}>
              <input
                type="text"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder="Organization name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                disabled={!newOrgName.trim()}
                className="mt-2 w-full rounded-lg bg-purple-600 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700 disabled:bg-gray-300"
              >
                Create
              </button>
            </form>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={cn("relative px-3", className)} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5 transition-colors hover:bg-gray-100",
          collapsed && "justify-center px-2"
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-sm font-bold text-[#a800b7]">
          {currentOrganization.name.charAt(0).toUpperCase()}
        </div>
        {!collapsed && (
          <div className="flex-1 overflow-hidden text-left">
            <p className="truncate text-sm font-medium text-gray-900">{currentOrganization.name}</p>
            <p className="text-xs text-gray-500">Organization</p>
          </div>
        )}
        {!collapsed && (
          <svg
            className={cn(
              "h-4 w-4 shrink-0 text-gray-400 transition-transform",
              isOpen && "rotate-180"
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {/* Dropdown menu */}
      {isOpen && !collapsed && (
        <div className="absolute top-full right-3 left-3 z-50 mt-1 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {/* Organization list */}
          <div className="max-h-48 overflow-y-auto">
            {organizations.map((org) => (
              <button
                key={org.id}
                onClick={() => handleSwitchOrg(org.id)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-gray-50",
                  org.id === currentOrganization.id && "bg-purple-50"
                )}
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-xs font-bold text-[#a800b7]">
                  {org.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium text-gray-900">{org.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{org.userRole.toLowerCase()}</p>
                </div>
                {org.id === currentOrganization.id && (
                  <svg
                    className="h-4 w-4 text-purple-600"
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
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="my-1 border-t border-gray-100" />

          {/* Create new organization */}
          {!isCreating ? (
            <button
              onClick={() => setIsCreating(true)}
              className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-gray-50"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Create organization</span>
            </button>
          ) : (
            <form onSubmit={handleCreateOrg} className="px-3 py-2">
              <input
                type="text"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder="Organization name"
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                autoFocus
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false)
                    setNewOrgName("")
                  }}
                  className="flex-1 rounded-lg border border-gray-300 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newOrgName.trim()}
                  className="flex-1 rounded-lg bg-purple-600 py-1.5 text-sm font-medium text-white transition-colors hover:bg-purple-700 disabled:bg-gray-300"
                >
                  Create
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
