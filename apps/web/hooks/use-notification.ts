"use client"

import { useCallback, useMemo } from "react"

import { useNotificationContext } from "@/contexts/notification"

/**
 * Hook for showing notifications/toasts throughout the application.
 *
 * @example
 * const notify = useNotification()
 *
 * // Show different types of notifications
 * notify.success("Changes saved successfully")
 * notify.error("Failed to save changes")
 * notify.warning("Your session will expire soon")
 * notify.info("New updates available")
 *
 * // With custom duration (in ms)
 * notify.error("Critical error occurred", 10000)
 */
export function useNotification() {
  const { showNotification, dismissNotification, clearAllNotifications } = useNotificationContext()

  const success = useCallback(
    (message: string, duration?: number) => {
      showNotification("success", message, duration)
    },
    [showNotification]
  )

  const error = useCallback(
    (message: string, duration?: number) => {
      showNotification("error", message, duration)
    },
    [showNotification]
  )

  const warning = useCallback(
    (message: string, duration?: number) => {
      showNotification("warning", message, duration)
    },
    [showNotification]
  )

  const info = useCallback(
    (message: string, duration?: number) => {
      showNotification("info", message, duration)
    },
    [showNotification]
  )

  return useMemo(
    () => ({
      success,
      error,
      warning,
      info,
      dismiss: dismissNotification,
      clearAll: clearAllNotifications,
    }),
    [success, error, warning, info, dismissNotification, clearAllNotifications]
  )
}
