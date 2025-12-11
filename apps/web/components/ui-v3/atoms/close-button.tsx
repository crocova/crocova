import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { CloseIcon } from "./icons"

export interface CloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly size?: "sm" | "md" | "lg"
}

const sizeMap = {
  sm: { button: "p-1", icon: "xs" as const },
  md: { button: "p-1.5", icon: "sm" as const },
  lg: { button: "p-2", icon: "md" as const },
}

const CloseButton = React.forwardRef<HTMLButtonElement, CloseButtonProps>(
  ({ className, size = "md", ...props }, ref) => {
    const { button, icon } = sizeMap[size]
    const t = useTranslations()

    return (
      <button
        type="button"
        className={cn(
          "rounded-sm text-gray-400 transition-colors",
          "hover:bg-gray-100 hover:text-gray-600",
          "focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none",
          button,
          className
        )}
        ref={ref}
        {...props}
      >
        <CloseIcon size={icon} />
        <span className="sr-only">{t("common.close")}</span>
      </button>
    )
  }
)
CloseButton.displayName = "CloseButton"

export { CloseButton }
