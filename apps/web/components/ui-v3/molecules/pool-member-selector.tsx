"use client"

import { useEffect, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { UserSummaryDto } from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"

interface PoolMemberSelectorProps {
  readonly members: UserSummaryDto[]
  readonly selectedIds: string[]
  readonly onChange: (ids: string[]) => void
  readonly disabled?: boolean
  readonly isLoading?: boolean
}

export function PoolMemberSelector({
  members,
  selectedIds,
  onChange,
  disabled,
  isLoading,
}: PoolMemberSelectorProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Escape key handler
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  // Filter members by search query
  const filteredMembers = members.filter((member) => {
    const query = searchQuery.toLowerCase()
    return member.name?.toLowerCase().includes(query) || member.email.toLowerCase().includes(query)
  })

  const handleToggle = (id: string) => {
    const newIds = selectedIds.includes(id)
      ? selectedIds.filter((v) => v !== id)
      : [...selectedIds, id]
    onChange(newIds)
  }

  const handleRemove = (id: string) => {
    onChange(selectedIds.filter((v) => v !== id))
  }

  // Get selected members for display
  const selectedMembers = members.filter((m) => selectedIds.includes(m.id))

  return (
    <div className="space-y-3">
      {/* Label */}
      <div>
        <Label className="text-sm font-medium text-gray-700">{t("interviewerPools.members")}</Label>
        <p className="font-secondary mt-0.5 text-xs text-gray-500">
          {t("interviewerPools.membersHint")}
        </p>
      </div>

      {/* Dropdown */}
      <div ref={containerRef} className="relative">
        <Button
          type="button"
          variant="outline"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "flex w-full items-center justify-between gap-2 px-3 py-2",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          <span className="flex items-center gap-2 text-gray-500">
            <SearchIcon size="sm" />
            {t("interviewerPools.searchMembers")}
          </span>
          {isOpen ? (
            <ChevronUpIcon size="sm" className="text-gray-400" />
          ) : (
            <ChevronDownIcon size="sm" className="text-gray-400" />
          )}
        </Button>

        {/* Dropdown Panel */}
        {isOpen && (
          <div className="absolute bottom-full z-50 mb-2 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
            {/* Search Input */}
            <div className="border-b border-gray-100 p-3">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("interviewerPools.searchMembers")}
                className="h-9"
                autoFocus
              />
            </div>

            {/* Members List */}
            <div className="max-h-64 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
                </div>
              ) : filteredMembers.length === 0 ? (
                <div className="py-8 text-center text-sm text-gray-500">
                  {t("common.noResults")}
                </div>
              ) : (
                filteredMembers.map((member) => {
                  const isSelected = selectedIds.includes(member.id)
                  return (
                    <div
                      key={member.id}
                      onClick={() => handleToggle(member.id)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors",
                        isSelected ? "bg-purple-50" : "hover:bg-gray-50"
                      )}
                    >
                      <Checkbox checked={isSelected} />
                      <Avatar src={member.image} alt={member.name || member.email} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {member.name || member.email}
                        </p>
                        {member.name && (
                          <p className="truncate text-xs text-gray-500">{member.email}</p>
                        )}
                      </div>
                      {member.title && (
                        <span className="shrink-0 text-xs text-gray-400">{member.title}</span>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Selected Members */}
      {selectedMembers.length > 0 ? (
        <div className="space-y-2">
          <p className="font-secondary text-xs font-medium text-gray-600">
            {t("interviewerPools.selectedMembers", { count: selectedMembers.length })}
          </p>
          <div className="space-y-1">
            {selectedMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2"
              >
                <Avatar src={member.image} alt={member.name || member.email} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {member.name || member.email}
                  </p>
                  {member.title && <p className="truncate text-xs text-gray-500">{member.title}</p>}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(member.id)}
                  className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600"
                >
                  <CloseIcon size="sm" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="font-secondary text-xs text-gray-400">
          {t("interviewerPools.addMembersLater")}
        </p>
      )}
    </div>
  )
}
