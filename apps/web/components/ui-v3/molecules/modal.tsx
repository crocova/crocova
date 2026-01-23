"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { CloseButton } from "../atoms/close-button"
import { Heading } from "../atoms/heading"
import { CardContainer } from "./card-container"

export interface ModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly title?: string
  readonly size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"
  readonly children: React.ReactNode
  readonly className?: string
  readonly showCloseButton?: boolean
  readonly closeOnOverlayClick?: boolean
  readonly closeOnEscape?: boolean
}

const sizeMap = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
}

export function Modal({
  isOpen,
  onClose,
  title,
  size = "md",
  children,
  className,
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
}: ModalProps) {
  const t = useTranslations()
  const [mounted, setMounted] = React.useState(false)
  const [isVisible, setIsVisible] = React.useState(false)
  const modalRef = React.useRef<HTMLDivElement>(null)
  const previousActiveElement = React.useRef<HTMLElement | null>(null)

  // Handle mounting for portal
  React.useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  // Handle visibility with animation delay
  React.useEffect(() => {
    if (isOpen) {
      // Store currently focused element
      previousActiveElement.current = document.activeElement as HTMLElement
      // Trigger animation
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
      // Prevent body scroll
      document.body.style.overflow = "hidden"
    } else {
      setIsVisible(false)
      // Restore body scroll
      document.body.style.overflow = ""
      // Restore focus
      if (previousActiveElement.current) {
        previousActiveElement.current.focus()
      }
    }

    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  // Handle escape key
  React.useEffect(() => {
    if (!isOpen || !closeOnEscape) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, closeOnEscape, onClose])

  // Focus trap
  React.useEffect(() => {
    if (!isOpen || !modalRef.current) return

    const modal = modalRef.current
    const focusableElements = modal.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    // Focus first element
    firstElement?.focus()

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    modal.addEventListener("keydown", handleTabKey)
    return () => modal.removeEventListener("keydown", handleTabKey)
  }, [isOpen])

  // Handle overlay click
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (closeOnOverlayClick && event.target === event.currentTarget) {
      onClose()
    }
  }

  if (!mounted || !isOpen) return null

  const modalContent = (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        "transition-opacity duration-200",
        isVisible ? "opacity-100" : "opacity-0"
      )}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 transition-opacity duration-200",
          isVisible ? "opacity-100" : "opacity-0"
        )}
        aria-hidden="true"
      />

      {/* Modal content */}
      <div
        ref={modalRef}
        className={cn(
          "relative z-10 w-full transition-all duration-200",
          sizeMap[size],
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0",
          className
        )}
      >
        <CardContainer padding="lg" shadow="xl">
          {/* Header */}
          {(title || showCloseButton) && (
            <div className="mb-6 flex items-center justify-between">
              {title && (
                <Heading level={2} size="lg" id="modal-title">
                  {title}
                </Heading>
              )}
              {showCloseButton && (
                <CloseButton
                  onClick={onClose}
                  className={cn(!title && "ml-auto")}
                  aria-label={t("modal.close")}
                />
              )}
            </div>
          )}

          {/* Content */}
          {children}
        </CardContainer>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

// Convenience sub-components for composability
export function ModalBody({
  children,
  className,
}: {
  readonly children: React.ReactNode
  readonly className?: string
}) {
  return <div className={cn("text-gray-600", className)}>{children}</div>
}

export function ModalFooter({
  children,
  className,
}: {
  readonly children: React.ReactNode
  readonly className?: string
}) {
  return <div className={cn("mt-6 flex items-center justify-end gap-3", className)}>{children}</div>
}
