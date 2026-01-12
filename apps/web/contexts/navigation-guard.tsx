"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { ConfirmationModal } from "@/components/ui-v3/molecules/confirmation-modal"
import { useTranslations } from "@/lib/i18n"

interface NavigationGuardConfig {
  isDirty: boolean
  // Optional custom modal content (defaults to common.unsavedChanges translations)
  title?: string
  message?: string
  stayLabel?: string
  leaveLabel?: string
}

interface NavigationGuardContextType {
  // Page registers its dirty state and handlers
  setGuard: (config: NavigationGuardConfig | null) => void

  // Navigation components call this before navigating
  // Returns true if navigation is allowed, false if blocked (modal shown)
  requestNavigation: (url: string) => boolean
}

const NavigationGuardContext = React.createContext<NavigationGuardContextType | null>(null)

// Sentinel key to identify our guard state in history
const GUARD_STATE_KEY = "navigationGuard"

export function NavigationGuardProvider({ children }: { readonly children: React.ReactNode }) {
  const t = useTranslations()
  const router = useRouter()

  const [guard, setGuardState] = React.useState<NavigationGuardConfig | null>(null)
  const [pendingUrl, setPendingUrl] = React.useState<string | null>(null)
  const [isBackNavigation, setIsBackNavigation] = React.useState(false)
  const hasGuardStateRef = React.useRef(false)

  const setGuard = React.useCallback((config: NavigationGuardConfig | null) => {
    setGuardState(config)
  }, [])

  const requestNavigation = React.useCallback(
    (url: string): boolean => {
      if (!guard?.isDirty) {
        return true // Allow navigation
      }
      setPendingUrl(url)
      setIsBackNavigation(false)
      return false // Block navigation, show modal
    },
    [guard]
  )

  // Handle browser back/forward button
  React.useEffect(() => {
    if (!guard?.isDirty) {
      hasGuardStateRef.current = false
      return
    }

    // Push a sentinel state when dirty, so we can intercept back button
    if (!hasGuardStateRef.current) {
      window.history.pushState({ [GUARD_STATE_KEY]: true }, "")
      hasGuardStateRef.current = true
    }

    const handlePopState = (_event: PopStateEvent) => {
      // User pressed back button
      if (guard?.isDirty) {
        // Push state back to prevent actual navigation
        window.history.pushState({ [GUARD_STATE_KEY]: true }, "")
        // Show modal for back navigation
        setPendingUrl("__back__")
        setIsBackNavigation(true)
      }
    }

    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [guard?.isDirty])

  const handleLeaveWithoutSaving = () => {
    setGuardState(null) // Clear guard to prevent re-trigger
    hasGuardStateRef.current = false

    if (isBackNavigation) {
      // For back navigation, go back twice (once for our sentinel, once for actual back)
      window.history.go(-2)
    } else if (pendingUrl) {
      router.push(pendingUrl)
    }

    setPendingUrl(null)
    setIsBackNavigation(false)
  }

  const handleStay = () => {
    setPendingUrl(null)
    setIsBackNavigation(false)
  }

  const contextValue = React.useMemo(
    () => ({ setGuard, requestNavigation }),
    [setGuard, requestNavigation]
  )

  return (
    <NavigationGuardContext.Provider value={contextValue}>
      {children}
      <ConfirmationModal
        isOpen={!!pendingUrl}
        onClose={handleStay}
        onConfirm={handleStay}
        onCancel={handleLeaveWithoutSaving}
        title={guard?.title ?? t("common.unsavedChanges.title")}
        message={guard?.message ?? t("common.unsavedChanges.message")}
        confirmLabel={guard?.stayLabel ?? t("common.unsavedChanges.stay")}
        cancelLabel={guard?.leaveLabel ?? t("common.unsavedChanges.leaveWithoutSaving")}
        variant="warning"
      />
    </NavigationGuardContext.Provider>
  )
}

export function useNavigationGuard() {
  const context = React.useContext(NavigationGuardContext)
  if (!context) {
    throw new Error("useNavigationGuard must be used within NavigationGuardProvider")
  }
  return context
}
