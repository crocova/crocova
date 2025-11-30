import * as React from "react"

import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: SelectOption[]
  placeholder?: string
  error?: boolean
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, options, placeholder, error, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          className={cn(
            "font-secondary flex h-12 w-full appearance-none rounded-xl border bg-white px-4 py-3 pr-10 text-base transition-colors",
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
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <ChevronDownIcon size="sm" className="text-gray-400" />
        </div>
      </div>
    )
  }
)
Select.displayName = "Select"

export { Select }
