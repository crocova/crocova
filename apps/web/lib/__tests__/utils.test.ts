import { describe, expect, it } from "vitest"

import { cn } from "../utils"

describe("cn (classnames utility)", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar")
  })

  it("handles conditional classes", () => {
    expect(cn("base", true && "active")).toBe("base active")
    expect(cn("base", false && "active")).toBe("base")
  })

  it("handles undefined and null", () => {
    expect(cn("foo", undefined, "bar", null)).toBe("foo bar")
  })

  it("handles arrays of classes", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar")
  })

  it("handles objects with boolean values", () => {
    expect(cn({ foo: true, bar: false, baz: true })).toBe("foo baz")
  })

  it("merges Tailwind classes correctly", () => {
    // tailwind-merge should dedupe conflicting utilities
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4")
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500")
    expect(cn("bg-red-500", "bg-blue-500")).toBe("bg-blue-500")
  })

  it("handles mixed inputs", () => {
    expect(
      cn("base", ["array-class"], { "object-class": true, "skipped-class": false }, "final")
    ).toBe("base array-class object-class final")
  })

  it("returns empty string for no inputs", () => {
    expect(cn()).toBe("")
  })

  it("handles responsive and state variants", () => {
    expect(cn("md:flex", "lg:hidden")).toBe("md:flex lg:hidden")
    expect(cn("hover:bg-blue-500", "focus:bg-red-500")).toBe("hover:bg-blue-500 focus:bg-red-500")
  })
})
