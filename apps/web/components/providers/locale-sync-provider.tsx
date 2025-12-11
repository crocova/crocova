"use client"

import { useLocaleSync } from "@/hooks/use-locale-sync"

interface LocaleSyncProviderProps {
  readonly children: React.ReactNode
}

/**
 * Client component that syncs locale preferences
 * Wraps children and runs locale sync on mount
 */
export function LocaleSyncProvider({ children }: LocaleSyncProviderProps) {
  useLocaleSync()
  return <>{children}</>
}
