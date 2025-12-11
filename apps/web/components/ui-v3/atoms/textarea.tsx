import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly error?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "font-secondary flex min-h-[120px] w-full rounded-sm border bg-white px-4 py-3 text-base transition-colors",
          "placeholder:text-gray-400",
          "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "resize-none",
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
Textarea.displayName = "Textarea"

export { Textarea }
