import { useCallback, useEffect, useRef, useState } from "react"

import { useDebounce } from "./use-debounce"

interface UseDebouncedSearchOptions {
  /** Initial search value (from URL params) */
  initialValue?: string
  /** Debounce delay in ms (default: 300) */
  delay?: number
  /** Callback when debounced value changes (triggers URL update) */
  onSearch: (query: string | undefined) => void
}

interface UseDebouncedSearchReturn {
  /** Current input value (for controlled input) */
  inputValue: string
  /** Update input value (instant, for onChange) */
  setInputValue: (value: string) => void
  /** Handler for input onChange event */
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  /** Handler for input onKeyDown event (Enter = immediate search, Escape = clear) */
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  /** Clear search and trigger callback */
  clear: () => void
}

/**
 * Hook for debounced search input with instant UI feedback.
 *
 * Provides:
 * - Instant local state updates for responsive typing
 * - Debounced callback for URL/API updates (default 300ms)
 * - Enter key for immediate search
 * - Escape key to clear search
 * - Syncs with URL on browser navigation
 */
export function useDebouncedSearch({
  initialValue = "",
  delay = 500,
  onSearch,
}: UseDebouncedSearchOptions): UseDebouncedSearchReturn {
  // Local state for instant UI feedback
  const [inputValue, setInputValue] = useState(initialValue)

  // Track the last value we sent to onSearch to avoid duplicate calls
  const lastSearchedValueRef = useRef<string | undefined>(initialValue || undefined)

  // Track if we should skip the next debounce effect (for immediate search)
  const skipNextDebounceRef = useRef(false)

  // Debounced value
  const debouncedValue = useDebounce(inputValue, delay)

  // Sync input value when initialValue changes (browser navigation)
  useEffect(() => {
    setInputValue(initialValue)
    lastSearchedValueRef.current = initialValue || undefined
  }, [initialValue])

  // Trigger onSearch when debounced value changes
  useEffect(() => {
    // Skip if we just did an immediate search
    if (skipNextDebounceRef.current) {
      skipNextDebounceRef.current = false
      return
    }

    const searchValue = debouncedValue || undefined

    // Avoid duplicate calls with the same value
    if (searchValue === lastSearchedValueRef.current) {
      return
    }

    lastSearchedValueRef.current = searchValue
    onSearch(searchValue)
  }, [debouncedValue, onSearch])

  // Force immediate search (bypasses debounce)
  const searchImmediately = useCallback(() => {
    const searchValue = inputValue || undefined

    // Avoid duplicate calls
    if (searchValue === lastSearchedValueRef.current) {
      return
    }

    skipNextDebounceRef.current = true
    lastSearchedValueRef.current = searchValue
    onSearch(searchValue)
  }, [inputValue, onSearch])

  // Clear search
  const clear = useCallback(() => {
    setInputValue("")
    if (lastSearchedValueRef.current !== undefined) {
      skipNextDebounceRef.current = true
      lastSearchedValueRef.current = undefined
      onSearch(undefined)
    }
  }, [onSearch])

  // Input onChange handler
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }, [])

  // Input onKeyDown handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        searchImmediately()
      } else if (e.key === "Escape") {
        e.preventDefault()
        clear()
      }
    },
    [searchImmediately, clear]
  )

  return {
    inputValue,
    setInputValue,
    handleChange,
    handleKeyDown,
    clear,
  }
}
