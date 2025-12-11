import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  readonly error?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "font-secondary flex h-12 w-full rounded-sm border bg-white px-4 py-3 text-base transition-colors",
          "placeholder:text-gray-400",
          "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-red-600 text-red-900 focus-visible:ring-red-600"
            : "border-gray-300 focus-visible:border-purple-600 focus-visible:ring-purple-600",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
