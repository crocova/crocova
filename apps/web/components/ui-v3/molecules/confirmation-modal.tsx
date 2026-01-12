"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { CheckIcon, TrashIcon, WarningIcon } from "../atoms/icons"
import { Modal } from "./modal"

export interface ConfirmationModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onConfirm: () => void | Promise<void>
  readonly onCancel?: () => void // Optional: called when cancel button clicked (defaults to onClose)
  readonly title: string
  readonly message: string
  readonly confirmLabel?: string
  readonly cancelLabel?: string
  readonly variant?: "danger" | "warning" | "info"
  readonly isLoading?: boolean
}

const variantConfig = {
  danger: {
    icon: TrashIcon,
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    buttonVariant: "default" as const,
    buttonClass: "bg-red-600 hover:bg-red-700 active:bg-red-800",
  },
  warning: {
    icon: WarningIcon,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    buttonVariant: "default" as const,
    buttonClass: "bg-amber-600 hover:bg-amber-700 active:bg-amber-800",
  },
  info: {
    icon: CheckIcon,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    buttonVariant: "default" as const,
    buttonClass: "",
  },
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  onCancel,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  isLoading = false,
}: ConfirmationModalProps) {
  const config = variantConfig[variant]
  const IconComponent = config.icon

  const handleConfirm = async () => {
    await onConfirm()
  }

  const handleCancel = () => {
    // Use onCancel if provided, otherwise fall back to onClose
    if (onCancel) {
      onCancel()
    } else {
      onClose()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={false} size="md">
      <div className="text-center">
        {/* Icon */}
        <div
          className={cn(
            "mx-auto flex h-12 w-12 items-center justify-center rounded-full",
            config.iconBg
          )}
        >
          <IconComponent size="md" className={config.iconColor} />
        </div>

        {/* Title */}
        <Heading level={3} className="mt-4">
          {title}
        </Heading>

        {/* Message */}
        <p className="mt-2 text-sm text-gray-500">{message}</p>

        {/* Actions */}
        <div className="mt-6 flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            isLoading={isLoading}
            className={config.buttonClass}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
