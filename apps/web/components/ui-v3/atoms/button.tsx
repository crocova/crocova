import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: "default" | "outline" | "ghost" | "warning"
  readonly size?: "xs" | "sm" | "default" | "lg"
  readonly isLoading?: boolean
  readonly loadingText?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      isLoading,
      loadingText,
      children,
      ...props
    },
    ref
  ) => {
    const t = useTranslations()
    const displayLoadingText = loadingText ?? t("common.loading")

    return (
      <button
        className={cn(
          "font-primary inline-flex items-center justify-center gap-2 rounded-sm font-semibold transition-all duration-200",
          "focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 focus-visible:outline-none",
          "disabled:pointer-events-none disabled:opacity-50",
          // Variants
          variant === "default" && "bg-[#a800b7] text-white hover:bg-[#8a0194] active:bg-[#721378]",
          variant === "outline" &&
            "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 active:bg-gray-100",
          variant === "ghost" && "text-gray-800 hover:bg-gray-100 active:bg-gray-200",
          variant === "warning" &&
            "border border-amber-500 bg-amber-50 text-amber-700 hover:border-amber-600 hover:bg-amber-100 active:bg-amber-200",
          // Sizes
          size === "xs" && "h-7 px-3 text-xs",
          size === "sm" && "h-9 px-4 text-sm",
          size === "default" && "h-10 px-6 text-base",
          size === "lg" && "h-12 px-8 text-lg",
          className
        )}
        ref={ref}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            {displayLoadingText}
          </>
        ) : (
          children
        )}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
