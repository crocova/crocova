"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import { useNotificationContext } from "@/contexts/notification"

import { Toast } from "./toast"

export function ToastContainer() {
  const [mounted, setMounted] = useState(false)
  const { notifications, dismissNotification } = useNotificationContext()

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  if (!mounted) return null

  const content = (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col-reverse gap-3"
    >
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          id={notification.id}
          type={notification.type}
          message={notification.message}
          duration={notification.duration}
          onDismiss={dismissNotification}
        />
      ))}
    </div>
  )

  return createPortal(content, document.body)
}
