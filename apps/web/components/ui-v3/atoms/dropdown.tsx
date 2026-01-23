"use client"

import { useEffect, useRef, useState } from "react"

export interface DropdownOption {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

interface DropdownProps {
  readonly options: DropdownOption[]
  readonly value: string
  readonly onChange: (value: string) => void
  readonly placeholder?: string
  readonly className?: string
  readonly error?: boolean
  readonly disabled?: boolean
  readonly size?: "sm" | "md"
  readonly fullWidth?: boolean
  /** Show skeleton loading items in the dropdown menu */
  readonly isLoading?: boolean
  /** Number of skeleton items to show when loading (default: 3) */
  readonly loadingItemCount?: number
  /** Position of dropdown menu relative to trigger (default: "bottom") */
  readonly position?: "bottom" | "top"
}

const sizeClasses = {
  sm: "h-9 px-3 py-2 text-sm",
  md: "h-12 px-4 py-3 text-base",
}

export function Dropdown({
  options,
  value,
  onChange,
  placeholder,
  className = "",
  error = false,
  disabled = false,
  size = "sm",
  fullWidth = false,
  isLoading = false,
  loadingItemCount = 3,
  position = "bottom",
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((opt) => opt.value === value)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Close dropdown on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  const handleSelect = (option: DropdownOption) => {
    if (disabled || option.disabled) return
    onChange(option.value)
    setIsOpen(false)
  }

  const handleToggle = () => {
    if (disabled) return
    setIsOpen(!isOpen)
  }

  // Get option button class based on state
  function getOptionClassName(option: DropdownOption) {
    if (option.disabled) {
      return "cursor-not-allowed text-gray-400"
    }
    if (option.value === value) {
      return "bg-purple-50 font-medium text-purple-700"
    }
    return "text-gray-700 hover:bg-gray-50"
  }

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`font-secondary flex ${fullWidth ? "w-full" : ""} items-center justify-between gap-1 rounded-sm border bg-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none ${sizeClasses[size]} ${
          error
            ? "border-red-600 text-red-900 focus-visible:border-red-600 focus-visible:ring-red-600"
            : "border-gray-300 text-gray-700 hover:border-gray-400 focus-visible:border-purple-600 focus-visible:ring-purple-600"
        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled}
      >
        <span className="flex items-center gap-2">
          {selectedOption?.icon && <span className="flex items-center">{selectedOption.icon}</span>}
          <span>{selectedOption?.label || placeholder || "Select..."}</span>
        </span>
        <svg
          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`animate-in fade-in absolute right-0 z-50 min-w-full duration-200 ${
            position === "top"
              ? "slide-in-from-bottom-2 bottom-full mb-2 origin-bottom-right"
              : "slide-in-from-top-2 mt-2 origin-top-right"
          }`}
        >
          <div
            className="ring-opacity-5 rounded-sm border border-gray-200 bg-white shadow-lg ring-1 ring-black"
            role="listbox"
          >
            {isLoading ? (
              // Skeleton loading items
              <div className="py-1">
                {Array.from({ length: loadingItemCount }).map((_, i) => (
                  <div key={`skeleton-${i}`} className="flex items-center gap-2 px-3 py-1.5">
                    <div className="h-5 w-5 animate-pulse rounded-full bg-gray-200" />
                    <div className="h-4 flex-1 animate-pulse rounded bg-gray-200" />
                  </div>
                ))}
              </div>
            ) : (
              // Regular options
              <div className="py-1">
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option)}
                    disabled={option.disabled}
                    className={`font-secondary flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors ${getOptionClassName(option)}`}
                    role="option"
                    aria-selected={option.value === value}
                    aria-disabled={option.disabled}
                  >
                    {option.icon && <span className="flex items-center">{option.icon}</span>}
                    <span>{option.label}</span>
                    {option.value === value && !option.disabled && (
                      <svg
                        className="ml-auto h-4 w-4 text-purple-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
