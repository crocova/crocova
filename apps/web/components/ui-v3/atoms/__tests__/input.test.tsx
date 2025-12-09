/* eslint-disable crocova/no-hardcoded-text */
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Input } from "../input"

describe("Input", () => {
  it("renders as a textbox", () => {
    render(<Input />)
    expect(screen.getByRole("textbox")).toBeInTheDocument()
  })

  it("renders with placeholder", () => {
    render(<Input placeholder="Enter text" />)
    expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument()
  })

  it("handles value changes", async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    render(<Input onChange={handleChange} />)
    await user.type(screen.getByRole("textbox"), "hello")

    expect(handleChange).toHaveBeenCalled()
  })

  it("displays controlled value", () => {
    render(<Input value="controlled value" readOnly />)
    expect(screen.getByRole("textbox")).toHaveValue("controlled value")
  })

  it("applies error state classes", () => {
    render(<Input error />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("border-red-600")
  })

  it("applies normal state classes when no error", () => {
    render(<Input />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("border-gray-300")
  })

  it("is disabled when disabled prop is true", () => {
    render(<Input disabled />)
    expect(screen.getByRole("textbox")).toBeDisabled()
  })

  it("applies custom className", () => {
    render(<Input className="custom-class" />)
    expect(screen.getByRole("textbox")).toHaveClass("custom-class")
  })

  it("forwards ref correctly", () => {
    const ref = vi.fn()
    render(<Input ref={ref} />)
    expect(ref).toHaveBeenCalled()
  })

  it("supports different input types", () => {
    const { rerender } = render(<Input type="email" />)
    expect(screen.getByRole("textbox")).toHaveAttribute("type", "email")

    rerender(<Input type="password" />)
    // Password inputs don't have textbox role
    expect(document.querySelector('input[type="password"]')).toBeInTheDocument()

    rerender(<Input type="number" />)
    expect(screen.getByRole("spinbutton")).toHaveAttribute("type", "number")
  })

  it("supports required attribute", () => {
    render(<Input required />)
    expect(screen.getByRole("textbox")).toBeRequired()
  })

  it("supports maxLength attribute", () => {
    render(<Input maxLength={10} />)
    expect(screen.getByRole("textbox")).toHaveAttribute("maxLength", "10")
  })

  it("supports name attribute", () => {
    render(<Input name="email" />)
    expect(screen.getByRole("textbox")).toHaveAttribute("name", "email")
  })
})
