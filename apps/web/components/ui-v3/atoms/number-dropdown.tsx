"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { CheckIcon, ChevronIcon } from "./icons"

export interface NumberDropdownProps {
  // Core props
  readonly value: number
  readonly onChange: (value: number) => void
  readonly options?: number[]

  // Custom input
  readonly allowCustom?: boolean
  readonly min?: number
  readonly max?: number

  // Appearance
  readonly size?: "xs" | "sm" | "md"
  readonly placeholder?: string
  readonly disabled?: boolean
  readonly className?: string
}

const sizeClasses = {
  xs: "h-7 px-2 py-1 text-sm",
  sm: "h-9 px-3 py-2 text-sm",
  md: "h-12 px-4 py-3 text-base",
}

const DEFAULT_OPTIONS = [10, 20, 50, 100]

export function NumberDropdown({
  value,
  onChange,
  options = DEFAULT_OPTIONS,
  allowCustom = true,
  min = 1,
  max = 1000,
  size = "sm",
  placeholder,
  disabled = false,
  className,
}: NumberDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [customInputValue, setCustomInputValue] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Check if current value is a preset or custom
  const isCustomValue = !options.includes(value)

  // Display label
  const displayValue = value?.toString() || placeholder || ""

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setCustomInputValue("")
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
        setCustomInputValue("")
      }
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  const handleToggle = () => {
    if (disabled) return
    setIsOpen(!isOpen)
  }

  const handleSelectPreset = (optionValue: number) => {
    onChange(optionValue)
    setIsOpen(false)
    setCustomInputValue("")
  }

  const handleCustomSubmit = () => {
    const trimmed = customInputValue.trim()
    if (trimmed === "") {
      return
    }

    const parsed = parseInt(trimmed, 10)
    if (!isNaN(parsed) && parsed > 0) {
      const clamped = Math.max(min, Math.min(max, parsed))
      onChange(clamped)
      setIsOpen(false)
      setCustomInputValue("")
    }
  }

  const handleCustomKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleCustomSubmit()
    } else if (e.key === "Escape") {
      e.stopPropagation()
      setCustomInputValue("")
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow positive integers
    const val = e.target.value
    if (val === "" || /^\d+$/.test(val)) {
      setCustomInputValue(val)
    }
  }

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={cn(
          "font-secondary flex items-center justify-between gap-1 rounded-sm border bg-white transition-colors",
          "focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-0 focus-visible:outline-none",
          "border-gray-300 text-gray-700 hover:border-gray-400",
          disabled && "cursor-not-allowed opacity-50",
          sizeClasses[size]
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span>{displayValue}</span>
        <ChevronIcon size="xs" direction={isOpen ? "up" : "down"} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            "animate-in fade-in slide-in-from-top-2 absolute right-0 z-50 mt-1 min-w-full origin-top-right rounded-sm border border-gray-200 bg-white shadow-lg duration-150"
          )}
        >
          {/* Preset Options */}
          <div className="py-1" role="listbox">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => handleSelectPreset(option)}
                className={cn(
                  "font-secondary flex w-full items-center justify-between px-3 py-1.5 text-left text-sm transition-colors",
                  option === value && !isCustomValue
                    ? "bg-purple-50 font-medium text-purple-700"
                    : "text-gray-700 hover:bg-gray-50"
                )}
                role="option"
                aria-selected={option === value && !isCustomValue}
              >
                <span>{option}</span>
                {option === value && !isCustomValue && (
                  <CheckIcon size="xs" className="text-purple-600" />
                )}
              </button>
            ))}
          </div>

          {/* Custom Input - Always Visible */}
          {allowCustom && (
            <>
              <div className="border-t border-gray-100" />
              <div className="p-2">
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={customInputValue}
                  onChange={handleInputChange}
                  onKeyDown={handleCustomKeyDown}
                  className={cn(
                    "font-secondary h-7 w-full rounded-sm border border-gray-300 bg-white px-2 text-sm",
                    "focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none",
                    isCustomValue && "border-purple-300"
                  )}
                  placeholder={isCustomValue ? value.toString() : `${min}-${max}`}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
