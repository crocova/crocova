"use client"

import { createContext, useCallback, useContext, useState, type ReactNode } from "react"

interface SidebarContextValue {
  collapsed: boolean
  setCollapsed: (value: boolean) => void
  collapseSidebar: () => void
  expandSidebar: () => void
  toggleSidebar: () => void
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

export function SidebarProvider({ children }: { children: ReactNode }) {
  // Initialize from localStorage synchronously
  const [collapsed, setCollapsedState] = useState<boolean>(() => {
    if (typeof window === "undefined") return false
    const saved = localStorage.getItem("sidebar-collapsed")
    return saved ? JSON.parse(saved) : false
  })

  const setCollapsed = useCallback((value: boolean) => {
    setCollapsedState(value)
    localStorage.setItem("sidebar-collapsed", JSON.stringify(value))
  }, [])

  const collapseSidebar = useCallback(() => setCollapsed(true), [setCollapsed])
  const expandSidebar = useCallback(() => setCollapsed(false), [setCollapsed])
  const toggleSidebar = useCallback(() => {
    setCollapsedState((prev) => {
      const newValue = !prev
      localStorage.setItem("sidebar-collapsed", JSON.stringify(newValue))
      return newValue
    })
  }, [])

  return (
    <SidebarContext.Provider
      value={{ collapsed, setCollapsed, collapseSidebar, expandSidebar, toggleSidebar }}
    >
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) throw new Error("useSidebar must be used within SidebarProvider")
  return context
}
