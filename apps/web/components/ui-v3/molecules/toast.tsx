"use client"

import { useCallback, useEffect, useState } from "react"

import type { NotificationType } from "@/contexts/notification"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { CloseButton } from "../atoms/close-button"
import { CheckIcon, CloseIcon, InfoIcon, WarningIcon } from "../atoms/icons"

interface ToastProps {
  readonly id: string
  readonly type: NotificationType
  readonly message: string
  readonly duration: number
  readonly onDismiss: (id: string) => void
}

const iconMap = {
  success: CheckIcon,
  error: CloseIcon,
  warning: WarningIcon,
  info: InfoIcon,
}

const styleMap = {
  success: {
    container: "bg-green-50 border-green-200",
    icon: "text-green-500",
    text: "text-green-800",
    progress: "bg-green-500",
  },
  error: {
    container: "bg-red-50 border-red-200",
    icon: "text-red-500",
    text: "text-red-800",
    progress: "bg-red-500",
  },
  warning: {
    container: "bg-amber-50 border-amber-200",
    icon: "text-amber-500",
    text: "text-amber-800",
    progress: "bg-amber-500",
  },
  info: {
    container: "bg-blue-50 border-blue-200",
    icon: "text-blue-500",
    text: "text-blue-800",
    progress: "bg-blue-500",
  },
}

export function Toast({ id, type, message, duration, onDismiss }: ToastProps) {
  const t = useTranslations()
  const [isVisible, setIsVisible] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const [progress, setProgress] = useState(100)

  const Icon = iconMap[type]
  const styles = styleMap[type]

  const handleDismiss = useCallback(() => {
    setIsLeaving(true)
    // Wait for exit animation before removing
    setTimeout(() => {
      onDismiss(id)
    }, 200)
  }, [id, onDismiss])

  // Entry animation
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Auto-dismiss with progress bar
  useEffect(() => {
    if (duration <= 0) return

    const startTime = Date.now()
    const updateInterval = 50 // Update every 50ms for smooth progress

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100)
      setProgress(remaining)

      if (remaining <= 0) {
        clearInterval(progressInterval)
        handleDismiss()
      }
    }, updateInterval)

    return () => clearInterval(progressInterval)
  }, [duration, handleDismiss])

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "pointer-events-auto relative w-80 overflow-hidden rounded-lg border shadow-lg",
        "transition-all duration-200 ease-out",
        styles.container,
        isVisible && !isLeaving ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      )}
    >
      <div className="flex items-start gap-3 p-4">
        {/* Icon */}
        <div className={cn("flex-shrink-0", styles.icon)}>
          <Icon size="sm" />
        </div>

        {/* Message */}
        <p className={cn("flex-1 text-sm font-medium", styles.text)}>{message}</p>

        {/* Close button */}
        <CloseButton
          size="sm"
          onClick={handleDismiss}
          className="flex-shrink-0"
          aria-label={t("notifications.dismiss")}
        />
      </div>

      {/* Progress bar */}
      {duration > 0 && (
        <div className="absolute right-0 bottom-0 left-0 h-1 bg-black/5">
          <div
            className={cn("h-full transition-all duration-50 ease-linear", styles.progress)}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  )
}
