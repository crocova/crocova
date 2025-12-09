/* eslint-disable crocova/no-hardcoded-text */
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "../button"

describe("Button", () => {
  it("renders children correctly", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: /click me/i })).toBeInTheDocument()
  })

  it("handles click events", async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()

    render(<Button onClick={handleClick}>Click me</Button>)
    await user.click(screen.getByRole("button"))

    expect(handleClick).toHaveBeenCalledOnce()
  })

  it("shows loading state with default text", () => {
    render(<Button isLoading>Submit</Button>)
    // The loading text comes from the mocked translation which returns the key
    expect(screen.getByText("common.loading")).toBeInTheDocument()
  })

  it("shows custom loading text when provided", () => {
    render(
      <Button isLoading loadingText="Please wait...">
        Submit
      </Button>
    )
    expect(screen.getByText("Please wait...")).toBeInTheDocument()
  })

  it("is disabled when loading", () => {
    render(<Button isLoading>Submit</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })

  it("is disabled when disabled prop is true", () => {
    render(<Button disabled>Submit</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })

  it("does not call onClick when disabled", async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()

    render(
      <Button onClick={handleClick} disabled>
        Click me
      </Button>
    )
    await user.click(screen.getByRole("button"))

    expect(handleClick).not.toHaveBeenCalled()
  })

  it("does not call onClick when loading", async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()

    render(
      <Button onClick={handleClick} isLoading>
        Click me
      </Button>
    )
    await user.click(screen.getByRole("button"))

    expect(handleClick).not.toHaveBeenCalled()
  })

  it("applies default variant classes", () => {
    render(<Button>Button</Button>)
    const button = screen.getByRole("button")
    expect(button).toHaveClass("bg-[#a800b7]")
  })

  it("applies outline variant classes", () => {
    render(<Button variant="outline">Button</Button>)
    const button = screen.getByRole("button")
    expect(button).toHaveClass("border")
    expect(button).toHaveClass("bg-white")
  })

  it("applies ghost variant classes", () => {
    render(<Button variant="ghost">Button</Button>)
    const button = screen.getByRole("button")
    expect(button).toHaveClass("text-gray-800")
  })

  it("applies size classes", () => {
    const { rerender } = render(<Button size="sm">Button</Button>)
    expect(screen.getByRole("button")).toHaveClass("h-9")

    rerender(<Button size="default">Button</Button>)
    expect(screen.getByRole("button")).toHaveClass("h-10")

    rerender(<Button size="lg">Button</Button>)
    expect(screen.getByRole("button")).toHaveClass("h-12")
  })

  it("applies custom className", () => {
    render(<Button className="custom-class">Button</Button>)
    expect(screen.getByRole("button")).toHaveClass("custom-class")
  })

  it("forwards ref correctly", () => {
    const ref = vi.fn()
    render(<Button ref={ref}>Button</Button>)
    expect(ref).toHaveBeenCalled()
  })

  it("supports type attribute", () => {
    render(<Button type="submit">Submit</Button>)
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit")
  })
})
