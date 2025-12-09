/* eslint-disable crocova/no-hardcoded-text */
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Checkbox } from "../checkbox"

describe("Checkbox", () => {
  it("renders unchecked by default when checked is false", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} />)
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false")
  })

  it("renders checked when checked is true", () => {
    render(<Checkbox checked={true} onCheckedChange={vi.fn()} />)
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
  })

  it("shows checkmark icon when checked", () => {
    const { rerender } = render(<Checkbox checked={false} onCheckedChange={vi.fn()} />)
    expect(document.querySelector("svg")).not.toBeInTheDocument()

    rerender(<Checkbox checked={true} onCheckedChange={vi.fn()} />)
    expect(document.querySelector("svg")).toBeInTheDocument()
  })

  it("calls onCheckedChange with toggled value when clicked", async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    render(<Checkbox checked={false} onCheckedChange={handleChange} />)
    await user.click(screen.getByRole("checkbox"))

    expect(handleChange).toHaveBeenCalledWith(true)
  })

  it("calls onCheckedChange with false when checked and clicked", async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    render(<Checkbox checked={true} onCheckedChange={handleChange} />)
    await user.click(screen.getByRole("checkbox"))

    expect(handleChange).toHaveBeenCalledWith(false)
  })

  it("does not call onCheckedChange when disabled", async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    render(<Checkbox checked={false} onCheckedChange={handleChange} disabled />)
    await user.click(screen.getByRole("checkbox"))

    expect(handleChange).not.toHaveBeenCalled()
  })

  it("is disabled when disabled prop is true", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} disabled />)
    expect(screen.getByRole("checkbox")).toBeDisabled()
  })

  it("applies custom className", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} className="custom-class" />)
    expect(screen.getByRole("checkbox")).toHaveClass("custom-class")
  })

  it("supports id attribute", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} id="my-checkbox" />)
    expect(screen.getByRole("checkbox")).toHaveAttribute("id", "my-checkbox")
  })

  it("supports aria-label", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} aria-label="Accept terms" />)
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-label", "Accept terms")
  })

  it("forwards ref correctly", () => {
    const ref = vi.fn()
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} ref={ref} />)
    expect(ref).toHaveBeenCalled()
  })

  it("applies checked styling when checked", () => {
    render(<Checkbox checked={true} onCheckedChange={vi.fn()} />)
    expect(screen.getByRole("checkbox")).toHaveClass("bg-purple-600")
  })

  it("applies unchecked styling when not checked", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} />)
    expect(screen.getByRole("checkbox")).toHaveClass("bg-white")
  })

  it("has type button to prevent form submission", () => {
    render(<Checkbox checked={false} onCheckedChange={vi.fn()} />)
    expect(screen.getByRole("checkbox")).toHaveAttribute("type", "button")
  })
})
