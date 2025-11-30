"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { CheckIcon, TrashIcon, WarningIcon } from "../atoms/icons"
import { Modal } from "./modal"

export interface ConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "danger" | "warning" | "info"
  isLoading?: boolean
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

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={false} size="sm">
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
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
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
