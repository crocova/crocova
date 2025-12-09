/* eslint-disable crocova/no-hardcoded-text */
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Textarea } from "../textarea"

describe("Textarea", () => {
  it("renders correctly", () => {
    render(<Textarea />)
    expect(screen.getByRole("textbox")).toBeInTheDocument()
  })

  it("renders with placeholder", () => {
    render(<Textarea placeholder="Enter description" />)
    expect(screen.getByPlaceholderText("Enter description")).toBeInTheDocument()
  })

  it("handles value changes", async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    render(<Textarea onChange={handleChange} />)
    await user.type(screen.getByRole("textbox"), "hello world")

    expect(handleChange).toHaveBeenCalled()
  })

  it("displays controlled value", () => {
    render(<Textarea value="controlled content" readOnly />)
    expect(screen.getByRole("textbox")).toHaveValue("controlled content")
  })

  it("applies error state classes", () => {
    render(<Textarea error />)
    const textarea = screen.getByRole("textbox")

    expect(textarea).toHaveClass("border-red-600")
  })

  it("applies normal state classes when no error", () => {
    render(<Textarea />)
    const textarea = screen.getByRole("textbox")

    expect(textarea).toHaveClass("border-gray-300")
  })

  it("is disabled when disabled prop is true", () => {
    render(<Textarea disabled />)
    expect(screen.getByRole("textbox")).toBeDisabled()
  })

  it("applies custom className", () => {
    render(<Textarea className="custom-class" />)
    expect(screen.getByRole("textbox")).toHaveClass("custom-class")
  })

  it("forwards ref correctly", () => {
    const ref = vi.fn()
    render(<Textarea ref={ref} />)
    expect(ref).toHaveBeenCalled()
  })

  it("has resize-none class by default", () => {
    render(<Textarea />)
    expect(screen.getByRole("textbox")).toHaveClass("resize-none")
  })

  it("has minimum height", () => {
    render(<Textarea />)
    expect(screen.getByRole("textbox")).toHaveClass("min-h-[120px]")
  })

  it("supports rows attribute", () => {
    render(<Textarea rows={10} />)
    expect(screen.getByRole("textbox")).toHaveAttribute("rows", "10")
  })

  it("supports maxLength attribute", () => {
    render(<Textarea maxLength={500} />)
    expect(screen.getByRole("textbox")).toHaveAttribute("maxLength", "500")
  })

  it("supports name attribute", () => {
    render(<Textarea name="description" />)
    expect(screen.getByRole("textbox")).toHaveAttribute("name", "description")
  })

  it("supports required attribute", () => {
    render(<Textarea required />)
    expect(screen.getByRole("textbox")).toBeRequired()
  })

  it("handles multiline input", async () => {
    const user = userEvent.setup()

    render(<Textarea />)
    const textarea = screen.getByRole("textbox")

    await user.type(textarea, "line 1{enter}line 2{enter}line 3")

    expect(textarea).toHaveValue("line 1\nline 2\nline 3")
  })
})
