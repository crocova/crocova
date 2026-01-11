import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Debounces a value by delaying updates until after `delay` milliseconds
 * have passed without the value changing.
 *
 * @param value - The value to debounce
 * @param delay - Delay in milliseconds (default: 300ms)
 * @returns The debounced value
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

/**
 * Returns a debounced version of the callback function that delays invocation
 * until after `delay` milliseconds have passed without being called again.
 *
 * @param callback - The function to debounce
 * @param delay - Delay in milliseconds (default: 500ms)
 * @returns Object with the debounced function and pending state
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic callback type needs any for flexibility
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 500
): {
  debouncedFn: (...args: Parameters<T>) => void
  isPending: boolean
  flush: () => void
  cancel: () => void
} {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const callbackRef = useRef(callback)
  const pendingArgsRef = useRef<Parameters<T> | null>(null)
  const [isPending, setIsPending] = useState(false)

  // Keep callback ref updated
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    pendingArgsRef.current = null
    setIsPending(false)
  }, [])

  const flush = useCallback(() => {
    if (timeoutRef.current && pendingArgsRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
      callbackRef.current(...pendingArgsRef.current)
      pendingArgsRef.current = null
      setIsPending(false)
    }
  }, [])

  const debouncedFn = useCallback(
    (...args: Parameters<T>) => {
      pendingArgsRef.current = args
      setIsPending(true)

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        if (pendingArgsRef.current) {
          callbackRef.current(...pendingArgsRef.current)
          pendingArgsRef.current = null
        }
        timeoutRef.current = null
        setIsPending(false)
      }, delay)
    },
    [delay]
  )

  return { debouncedFn, isPending, flush, cancel }
}
