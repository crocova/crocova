/* eslint-disable crocova/no-hardcoded-text */
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Select, type SelectOption } from "../select"

const defaultOptions: SelectOption[] = [
  { value: "option1", label: "Option 1" },
  { value: "option2", label: "Option 2" },
  { value: "option3", label: "Option 3" },
]

describe("Select", () => {
  it("renders all options", () => {
    render(<Select options={defaultOptions} />)
    const select = screen.getByRole("combobox")

    expect(select.querySelectorAll("option")).toHaveLength(3)
    expect(screen.getByText("Option 1")).toBeInTheDocument()
    expect(screen.getByText("Option 2")).toBeInTheDocument()
    expect(screen.getByText("Option 3")).toBeInTheDocument()
  })

  it("renders placeholder as first option", () => {
    render(<Select options={defaultOptions} placeholder="Select an option" />)
    const options = screen.getAllByRole("option")

    expect(options[0]).toHaveTextContent("Select an option")
    expect(options[0]).toHaveValue("")
  })

  it("placeholder is disabled by default", () => {
    render(<Select options={defaultOptions} placeholder="Select an option" />)
    const placeholderOption = screen.getByRole("option", { name: "Select an option" })

    expect(placeholderOption).toBeDisabled()
  })

  it("placeholder is selectable when placeholderSelectable is true", () => {
    render(<Select options={defaultOptions} placeholder="Select an option" placeholderSelectable />)
    const placeholderOption = screen.getByRole("option", { name: "Select an option" })

    expect(placeholderOption).not.toBeDisabled()
  })

  it("handles value changes", async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    render(<Select options={defaultOptions} onChange={handleChange} />)

    await user.selectOptions(screen.getByRole("combobox"), "option2")

    expect(handleChange).toHaveBeenCalled()
  })

  it("displays selected value", () => {
    render(<Select options={defaultOptions} value="option2" readOnly />)
    expect(screen.getByRole("combobox")).toHaveValue("option2")
  })

  it("applies error state classes", () => {
    render(<Select options={defaultOptions} error />)
    const select = screen.getByRole("combobox")

    expect(select).toHaveClass("border-red-600")
  })

  it("applies normal state classes when no error", () => {
    render(<Select options={defaultOptions} />)
    const select = screen.getByRole("combobox")

    expect(select).toHaveClass("border-gray-300")
  })

  it("is disabled when disabled prop is true", () => {
    render(<Select options={defaultOptions} disabled />)
    expect(screen.getByRole("combobox")).toBeDisabled()
  })

  it("applies custom className", () => {
    render(<Select options={defaultOptions} className="custom-class" />)
    expect(screen.getByRole("combobox")).toHaveClass("custom-class")
  })

  it("forwards ref correctly", () => {
    const ref = vi.fn()
    render(<Select options={defaultOptions} ref={ref} />)
    expect(ref).toHaveBeenCalled()
  })

  it("applies sm size classes", () => {
    render(<Select options={defaultOptions} size="sm" />)
    const select = screen.getByRole("combobox")

    expect(select).toHaveClass("h-10")
    expect(select).toHaveClass("text-sm")
  })

  it("applies md size classes (default)", () => {
    render(<Select options={defaultOptions} />)
    const select = screen.getByRole("combobox")

    expect(select).toHaveClass("h-12")
    expect(select).toHaveClass("text-base")
  })

  it("renders chevron icon", () => {
    render(<Select options={defaultOptions} />)
    // The icon is rendered in a div with pointer-events-none
    expect(document.querySelector("svg")).toBeInTheDocument()
  })

  it("supports name attribute", () => {
    render(<Select options={defaultOptions} name="category" />)
    expect(screen.getByRole("combobox")).toHaveAttribute("name", "category")
  })

  it("supports required attribute", () => {
    render(<Select options={defaultOptions} required />)
    expect(screen.getByRole("combobox")).toBeRequired()
  })

  it("handles empty options array", () => {
    render(<Select options={[]} placeholder="No options" />)
    const options = screen.getAllByRole("option")

    expect(options).toHaveLength(1)
    expect(options[0]).toHaveTextContent("No options")
  })
})
