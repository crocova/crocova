"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"

export type NotificationType = "success" | "error" | "warning" | "info"

export interface Notification {
  id: string
  type: NotificationType
  message: string
  duration: number
  createdAt: number
}

interface NotificationContextValue {
  notifications: Notification[]
  showNotification: (type: NotificationType, message: string, duration?: number) => void
  dismissNotification: (id: string) => void
  clearAllNotifications: () => void
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

// Default durations per type (in ms)
const DEFAULT_DURATIONS: Record<NotificationType, number> = {
  success: 4000,
  error: 6000,
  warning: 5000,
  info: 4000,
}

const MAX_NOTIFICATIONS = 5

let notificationId = 0

export function NotificationProvider({ children }: { readonly children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const showNotification = useCallback(
    (type: NotificationType, message: string, duration?: number) => {
      const id = `notification-${++notificationId}`
      const notification: Notification = {
        id,
        type,
        message,
        duration: duration ?? DEFAULT_DURATIONS[type],
        createdAt: Date.now(),
      }

      setNotifications((prev) => {
        // Keep only the most recent notifications within the limit
        const updated = [notification, ...prev].slice(0, MAX_NOTIFICATIONS)
        return updated
      })
    },
    []
  )

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  // Memoize context value to prevent unnecessary re-renders of consumers
  const value = useMemo(
    () => ({ notifications, showNotification, dismissNotification, clearAllNotifications }),
    [notifications, showNotification, dismissNotification, clearAllNotifications]
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export function useNotificationContext() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error("useNotificationContext must be used within NotificationProvider")
  }
  return context
}
