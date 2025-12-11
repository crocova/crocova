"use client"

import * as React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import PhoneInputWithCountry, { getCountryCallingCode } from "react-phone-number-input"
import flags from "react-phone-number-input/flags"
import en from "react-phone-number-input/locale/en.json"
import es from "react-phone-number-input/locale/es.json"
import ptBR from "react-phone-number-input/locale/pt-BR.json"

import type { CountryCode, E164Number } from "libphonenumber-js/core"

import "react-phone-number-input/style.css"

import { useLocale, useTranslations, type Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

// Locale labels for country names
const localeLabels: Record<Locale, typeof en> = {
  en,
  es,
  "pt-BR": ptBR,
}

// =============================================================================
// Country Select Component (Searchable Dropdown) - External/Gray Theme
// =============================================================================

interface CountryOption {
  value?: string
  label: string
}

interface CountrySelectProps {
  readonly value?: string
  readonly onChange: (value?: string) => void
  readonly options: CountryOption[]
  readonly disabled?: boolean
  readonly iconComponent: React.ComponentType<{ country: string; label: string }>
}

function CountrySelect({
  value,
  onChange,
  options,
  disabled,
  iconComponent: Icon,
}: CountrySelectProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Filter options based on search
  const filteredOptions = React.useMemo(() => {
    if (!search) return options
    const query = search.toLowerCase()
    return options.filter(
      (opt) => opt.label.toLowerCase().includes(query) || opt.value?.toLowerCase().includes(query)
    )
  }, [options, search])

  // Reset selection when filtered options change
  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredOptions])

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setSearch("")
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Scroll selected item into view
  useEffect(() => {
    if (isOpen && listRef.current) {
      const selectedElement = listRef.current.children[selectedIndex] as HTMLElement
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: "nearest" })
      }
    }
  }, [selectedIndex, isOpen])

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          setIsOpen(true)
          setTimeout(() => inputRef.current?.focus(), 0)
        }
        return
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedIndex((i) => Math.min(i + 1, filteredOptions.length - 1))
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((i) => Math.max(i - 1, 0))
          break
        case "Enter":
          e.preventDefault()
          if (filteredOptions[selectedIndex]) {
            onChange(filteredOptions[selectedIndex].value)
            setIsOpen(false)
            setSearch("")
          }
          break
        case "Escape":
          e.preventDefault()
          setIsOpen(false)
          setSearch("")
          break
      }
    },
    [isOpen, filteredOptions, selectedIndex, onChange]
  )

  const handleSelect = (option: CountryOption) => {
    onChange(option.value)
    setIsOpen(false)
    setSearch("")
  }

  const handleButtonClick = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) {
        setTimeout(() => inputRef.current?.focus(), 0)
      }
    }
  }

  // Get calling code for display
  const getCallingCode = (countryCode?: string) => {
    if (!countryCode) return ""
    try {
      return `+${getCountryCallingCode(countryCode as CountryCode)}`
    } catch {
      return ""
    }
  }

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={handleButtonClick}
        disabled={disabled}
        className={cn(
          "mr-2 flex items-center gap-1 border-r border-gray-200 pr-2",
          "rounded-l transition-colors hover:bg-gray-50",
          disabled && "cursor-not-allowed opacity-50"
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {value && Icon && (
          <Icon country={value} label={options.find((o) => o.value === value)?.label || value} />
        )}
        <svg
          className={cn("h-3 w-3 text-gray-400 transition-transform", isOpen && "rotate-180")}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 w-[calc(100vw-2rem)] max-w-64 rounded-md border border-gray-200 bg-white shadow-lg sm:w-64">
          {/* Search input */}
          <div className="border-b border-gray-100 p-2">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("phoneInput.searchCountries")}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-gray-400 focus:outline-none"
              autoComplete="off"
            />
          </div>

          {/* Options list */}
          <div ref={listRef} className="max-h-48 overflow-y-auto py-1" role="listbox">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-center text-sm text-gray-500">
                {t("phoneInput.noCountriesFound")}
              </div>
            ) : (
              filteredOptions.map((option, index) => (
                <button
                  key={option.value || "international"}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    handleSelect(option)
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors",
                    index === selectedIndex
                      ? "bg-gray-100 font-medium text-gray-900"
                      : "text-gray-900 hover:bg-gray-50"
                  )}
                  role="option"
                  aria-selected={option.value === value}
                >
                  {option.value && Icon && <Icon country={option.value} label={option.label} />}
                  <span className="flex-1 truncate">{option.label}</span>
                  {option.value && (
                    <span className="text-xs text-gray-400">{getCallingCode(option.value)}</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// =============================================================================
// Phone Input Field Component (extracted to prevent re-creation on every render)
// =============================================================================

const PhoneInputField = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function PhoneInputField(props, inputRef) {
  return (
    <input
      {...props}
      ref={inputRef}
      className={cn(
        "font-secondary flex h-full w-full bg-transparent text-base outline-none",
        "placeholder:text-gray-400",
        "disabled:cursor-not-allowed disabled:opacity-50",
        props.className
      )}
    />
  )
})

// =============================================================================
// Phone Input Component - External/Gray Theme
// =============================================================================

export interface PhoneInputProps {
  readonly value?: E164Number | undefined
  readonly onChange?: (value: E164Number | undefined) => void
  readonly defaultCountry?: CountryCode
  readonly placeholder?: string
  readonly required?: boolean
  readonly disabled?: boolean
  readonly className?: string
  readonly error?: boolean
  readonly name?: string
}

const PhoneInput = React.forwardRef<HTMLDivElement, PhoneInputProps>(
  (
    {
      value,
      onChange,
      defaultCountry = "US",
      placeholder = "+1 (555) 123-4567",
      required,
      disabled,
      className,
      error,
      name,
    },
    ref
  ) => {
    const locale = useLocale()

    return (
      <div ref={ref} className={cn("phone-input-wrapper", className)}>
        <PhoneInputWithCountry
          international
          countryCallingCodeEditable={false}
          defaultCountry={defaultCountry}
          value={value}
          onChange={onChange || (() => {})}
          placeholder={placeholder}
          disabled={disabled}
          flags={flags}
          labels={localeLabels[locale]}
          countrySelectComponent={CountrySelect}
          inputComponent={PhoneInputField}
          name={name}
          required={required}
          className={cn(
            "font-secondary flex h-12 w-full rounded-sm border bg-white px-3 py-2 text-base transition-colors",
            "focus-within:ring-2 focus-within:ring-offset-0",
            disabled && "cursor-not-allowed opacity-50",
            error
              ? "border-red-600 text-red-900 focus-within:ring-red-600"
              : "border-gray-300 focus-within:border-gray-400 focus-within:ring-gray-400"
          )}
        />
      </div>
    )
  }
)

PhoneInput.displayName = "PhoneInput"

export { PhoneInput }
