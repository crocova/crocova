import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useDebounce } from "../use-debounce"

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("initial", 500))
    expect(result.current).toBe("initial")
  })

  it("does not update value before delay", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: "initial" },
    })

    rerender({ value: "updated" })

    // Value should still be initial before delay
    expect(result.current).toBe("initial")

    // Advance timer but not fully
    act(() => {
      vi.advanceTimersByTime(300)
    })

    // Still should be initial
    expect(result.current).toBe("initial")
  })

  it("updates value after delay", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: "initial" },
    })

    rerender({ value: "updated" })

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(result.current).toBe("updated")
  })

  it("uses default delay of 300ms", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value), {
      initialProps: { value: "initial" },
    })

    rerender({ value: "updated" })

    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(result.current).toBe("initial")

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe("updated")
  })

  it("resets timer when value changes rapidly", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: "initial" },
    })

    // First change
    rerender({ value: "first" })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    // Second change before delay completes
    rerender({ value: "second" })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    // Should still be initial because timer was reset
    expect(result.current).toBe("initial")

    // Complete the delay for the second change
    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(result.current).toBe("second")
  })

  it("works with different value types", () => {
    // Number
    const { result: numberResult, rerender: rerenderNumber } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: 0 } }
    )

    rerenderNumber({ value: 42 })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(numberResult.current).toBe(42)

    // Object
    const { result: objectResult, rerender: rerenderObject } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: { foo: "bar" } } }
    )

    const newObject = { foo: "baz" }
    rerenderObject({ value: newObject })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(objectResult.current).toEqual({ foo: "baz" })

    // Boolean
    const { result: boolResult, rerender: rerenderBool } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: false } }
    )

    rerenderBool({ value: true })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(boolResult.current).toBe(true)
  })

  it("handles delay change", () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: "initial", delay: 500 },
    })

    // Change value with original delay
    rerender({ value: "updated", delay: 500 })

    // Change delay - this should reset the timer
    rerender({ value: "updated", delay: 200 })

    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(result.current).toBe("updated")
  })

  it("cleans up timer on unmount", () => {
    const clearTimeoutSpy = vi.spyOn(global, "clearTimeout")

    const { unmount, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: "initial" },
    })

    rerender({ value: "updated" })
    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalled()
    clearTimeoutSpy.mockRestore()
  })
})
