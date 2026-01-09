"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface Tab {
  readonly id: string
  readonly label: string
  readonly icon?: React.ReactNode
}

export interface TabsProps {
  readonly tabs: Tab[]
  readonly activeTab: string
  readonly onTabChange: (tabId: string) => void
  readonly className?: string
}

export function Tabs({ tabs, activeTab, onTabChange, className }: TabsProps) {
  return (
    <div className={cn("flex border-b border-gray-200", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
            "-mb-px border-b-2",
            activeTab === tab.id
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          )}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  )
}
