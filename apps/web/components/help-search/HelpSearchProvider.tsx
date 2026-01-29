"use client"

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react"

interface HelpSearchContextType {
  isOpen: boolean
  openSearch: () => void
  closeSearch: () => void
  toggleSearch: () => void
}

const HelpSearchContext = createContext<HelpSearchContextType | undefined>(undefined)

export function HelpSearchProvider({ children }: { readonly children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const openSearch = useCallback(() => setIsOpen(true), [])
  const closeSearch = useCallback(() => setIsOpen(false), [])
  const toggleSearch = useCallback(() => setIsOpen((prev) => !prev), [])

  // Global keyboard shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault()
        toggleSearch()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [toggleSearch])

  return (
    <HelpSearchContext.Provider value={{ isOpen, openSearch, closeSearch, toggleSearch }}>
      {children}
    </HelpSearchContext.Provider>
  )
}

export function useHelpSearchModal() {
  const context = useContext(HelpSearchContext)
  if (!context) {
    throw new Error("useHelpSearchModal must be used within a HelpSearchProvider")
  }
  return context
}
