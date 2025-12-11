import * as React from "react"

import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children" | "size"> {
  readonly options: SelectOption[]
  readonly placeholder?: string
  /** When true, placeholder can be selected and represents an empty value. Default: false */
  readonly placeholderSelectable?: boolean
  readonly error?: boolean
  /** Customize the select size. Default: md */
  readonly size?: "sm" | "md"
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      options,
      placeholder,
      placeholderSelectable = false,
      error,
      size = "md",
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: "h-10 px-3 py-2 pr-8 text-sm",
      md: "h-12 px-4 py-3 pr-10 text-base",
    }

    return (
      <div className="relative">
        <select
          className={cn(
            "font-secondary flex w-full appearance-none rounded-sm border bg-white transition-colors",
            sizeClasses[size],
            "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-red-600 text-red-900 focus-visible:ring-red-600"
              : "border-gray-300 focus-visible:border-purple-600 focus-visible:ring-purple-600",
            className
          )}
          ref={ref}
          {...props}
        >
          {placeholder && (
            <option value="" disabled={!placeholderSelectable}>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <div
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 flex items-center",
            size === "sm" ? "pr-2" : "pr-3"
          )}
        >
          <ChevronDownIcon size={size === "sm" ? "xs" : "sm"} className="text-gray-400" />
        </div>
      </div>
    )
  }
)
Select.displayName = "Select"

export { Select }
