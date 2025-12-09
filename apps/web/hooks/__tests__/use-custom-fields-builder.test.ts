import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { CustomFieldFormState } from "@/types/job-posting"

import { useCustomFieldsBuilder } from "../use-custom-fields-builder"

describe("useCustomFieldsBuilder", () => {
  describe("initialization", () => {
    it("initializes with empty array by default", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())
      expect(result.current.fields).toEqual([])
    })

    it("initializes with provided fields", () => {
      const initialFields: CustomFieldFormState[] = [
        {
          id: "field-1",
          type: "TEXT",
          label: "Custom Field",
          placeholder: "Enter value",
          required: true,
          options: [],
        },
      ]

      const { result } = renderHook(() => useCustomFieldsBuilder(initialFields))
      expect(result.current.fields).toEqual(initialFields)
    })
  })

  describe("addField", () => {
    it("adds a TEXT field with default values", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
      })

      expect(result.current.fields).toHaveLength(1)
      expect(result.current.fields[0]).toMatchObject({
        type: "TEXT",
        label: "",
        placeholder: "",
        required: false,
        options: [],
      })
      expect(result.current.fields[0].id).toMatch(/^field-/)
    })

    it("adds a TEXTAREA field", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXTAREA")
      })

      expect(result.current.fields[0].type).toBe("TEXTAREA")
      expect(result.current.fields[0].options).toEqual([])
    })

    it("adds a RADIO field with one default option", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("RADIO")
      })

      expect(result.current.fields[0].type).toBe("RADIO")
      expect(result.current.fields[0].options).toHaveLength(1)
      expect(result.current.fields[0].options[0]).toMatchObject({
        label: "",
        value: "",
      })
    })

    it("adds a DROPDOWN field with one default option", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("DROPDOWN")
      })

      expect(result.current.fields[0].type).toBe("DROPDOWN")
      expect(result.current.fields[0].options).toHaveLength(1)
    })

    it("appends new fields to the end", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
        result.current.addField("RADIO")
      })

      expect(result.current.fields).toHaveLength(3)
      expect(result.current.fields[0].type).toBe("TEXT")
      expect(result.current.fields[1].type).toBe("TEXTAREA")
      expect(result.current.fields[2].type).toBe("RADIO")
    })
  })

  describe("updateField", () => {
    it("updates field label", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
      })

      const fieldId = result.current.fields[0].id

      act(() => {
        result.current.updateField(fieldId, { label: "New Label" })
      })

      expect(result.current.fields[0].label).toBe("New Label")
    })

    it("updates multiple field properties at once", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
      })

      const fieldId = result.current.fields[0].id

      act(() => {
        result.current.updateField(fieldId, {
          label: "Updated Label",
          placeholder: "Updated Placeholder",
          required: true,
        })
      })

      expect(result.current.fields[0]).toMatchObject({
        label: "Updated Label",
        placeholder: "Updated Placeholder",
        required: true,
      })
    })

    it("only updates the specified field", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
      })

      const firstFieldId = result.current.fields[0].id
      const secondFieldId = result.current.fields[1].id

      act(() => {
        result.current.updateField(firstFieldId, { label: "First Updated" })
      })

      expect(result.current.fields[0].label).toBe("First Updated")
      expect(result.current.fields[1].label).toBe("")
      expect(result.current.fields[1].id).toBe(secondFieldId)
    })

    it("does nothing for non-existent field ID", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
      })

      const originalField = { ...result.current.fields[0] }

      act(() => {
        result.current.updateField("non-existent-id", { label: "Should not update" })
      })

      expect(result.current.fields[0]).toEqual(originalField)
    })
  })

  describe("deleteField", () => {
    it("deletes a field by ID", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
      })

      const firstFieldId = result.current.fields[0].id

      act(() => {
        result.current.deleteField(firstFieldId)
      })

      expect(result.current.fields).toHaveLength(1)
      expect(result.current.fields[0].type).toBe("TEXTAREA")
    })

    it("does nothing for non-existent field ID", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
      })

      act(() => {
        result.current.deleteField("non-existent-id")
      })

      expect(result.current.fields).toHaveLength(1)
    })

    it("can delete all fields", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
      })

      const ids = result.current.fields.map((f) => f.id)

      act(() => {
        ids.forEach((id) => result.current.deleteField(id))
      })

      expect(result.current.fields).toHaveLength(0)
    })
  })

  describe("reorderFields", () => {
    it("reorders fields by swapping positions", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
        result.current.addField("RADIO")
      })

      const [first, second, third] = result.current.fields

      act(() => {
        result.current.reorderFields(first.id, third.id)
      })

      // After moving first to third position
      expect(result.current.fields[0].id).toBe(second.id)
      expect(result.current.fields[1].id).toBe(third.id)
      expect(result.current.fields[2].id).toBe(first.id)
    })

    it("does nothing for non-existent IDs", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
      })

      const originalOrder = result.current.fields.map((f) => f.id)

      act(() => {
        result.current.reorderFields("non-existent", result.current.fields[0].id)
      })

      expect(result.current.fields.map((f) => f.id)).toEqual(originalOrder)
    })
  })

  describe("addOption", () => {
    it("adds an option to a field", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("DROPDOWN")
      })

      const fieldId = result.current.fields[0].id
      expect(result.current.fields[0].options).toHaveLength(1) // Initial option

      act(() => {
        result.current.addOption(fieldId)
      })

      expect(result.current.fields[0].options).toHaveLength(2)
      expect(result.current.fields[0].options[1]).toMatchObject({
        label: "",
        value: "",
      })
    })

    it("does nothing for non-existent field ID", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("DROPDOWN")
      })

      act(() => {
        result.current.addOption("non-existent-id")
      })

      expect(result.current.fields[0].options).toHaveLength(1)
    })
  })

  describe("updateOption", () => {
    it("updates an option's label and value", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("RADIO")
      })

      const fieldId = result.current.fields[0].id
      const optionId = result.current.fields[0].options[0].id

      act(() => {
        result.current.updateOption(fieldId, optionId, {
          label: "Option Label",
          value: "option_value",
        })
      })

      expect(result.current.fields[0].options[0]).toMatchObject({
        label: "Option Label",
        value: "option_value",
      })
    })

    it("only updates the specified option", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("RADIO")
      })

      const fieldId = result.current.fields[0].id

      act(() => {
        result.current.addOption(fieldId)
      })

      const [firstOption, secondOption] = result.current.fields[0].options

      act(() => {
        result.current.updateOption(fieldId, firstOption.id, { label: "First Option" })
      })

      expect(result.current.fields[0].options[0].label).toBe("First Option")
      expect(result.current.fields[0].options[1].label).toBe("")
      expect(result.current.fields[0].options[1].id).toBe(secondOption.id)
    })
  })

  describe("deleteOption", () => {
    it("deletes an option from a field", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("DROPDOWN")
      })

      const fieldId = result.current.fields[0].id

      act(() => {
        result.current.addOption(fieldId)
        result.current.addOption(fieldId)
      })

      expect(result.current.fields[0].options).toHaveLength(3)

      const optionToDelete = result.current.fields[0].options[1].id

      act(() => {
        result.current.deleteOption(fieldId, optionToDelete)
      })

      expect(result.current.fields[0].options).toHaveLength(2)
      expect(result.current.fields[0].options.find((o) => o.id === optionToDelete)).toBeUndefined()
    })

    it("can delete all options", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("DROPDOWN")
      })

      const fieldId = result.current.fields[0].id
      const optionId = result.current.fields[0].options[0].id

      act(() => {
        result.current.deleteOption(fieldId, optionId)
      })

      expect(result.current.fields[0].options).toHaveLength(0)
    })
  })

  describe("reorderOptions", () => {
    it("reorders options within a field", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("RADIO")
      })

      const fieldId = result.current.fields[0].id

      act(() => {
        result.current.addOption(fieldId)
        result.current.addOption(fieldId)
      })

      // Update options with labels to track them
      const options = result.current.fields[0].options
      act(() => {
        result.current.updateOption(fieldId, options[0].id, { label: "First" })
        result.current.updateOption(fieldId, options[1].id, { label: "Second" })
        result.current.updateOption(fieldId, options[2].id, { label: "Third" })
      })

      const [first, , third] = result.current.fields[0].options

      act(() => {
        result.current.reorderOptions(fieldId, first.id, third.id)
      })

      expect(result.current.fields[0].options[0].label).toBe("Second")
      expect(result.current.fields[0].options[1].label).toBe("Third")
      expect(result.current.fields[0].options[2].label).toBe("First")
    })

    it("does nothing for non-existent option IDs", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("RADIO")
      })

      const fieldId = result.current.fields[0].id
      const originalOptionId = result.current.fields[0].options[0].id

      act(() => {
        result.current.reorderOptions(fieldId, "non-existent", originalOptionId)
      })

      expect(result.current.fields[0].options[0].id).toBe(originalOptionId)
    })
  })

  describe("setFields", () => {
    it("replaces all fields with new array", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
        result.current.addField("TEXTAREA")
      })

      const newFields: CustomFieldFormState[] = [
        {
          id: "new-field-1",
          type: "RADIO",
          label: "New Field",
          placeholder: "",
          required: true,
          options: [{ id: "opt-1", label: "Option", value: "option" }],
        },
      ]

      act(() => {
        result.current.setFields(newFields)
      })

      expect(result.current.fields).toEqual(newFields)
    })

    it("can set empty array", () => {
      const { result } = renderHook(() => useCustomFieldsBuilder())

      act(() => {
        result.current.addField("TEXT")
      })

      act(() => {
        result.current.setFields([])
      })

      expect(result.current.fields).toEqual([])
    })
  })

  describe("hook stability", () => {
    it("returns stable function references", () => {
      const { result, rerender } = renderHook(() => useCustomFieldsBuilder())

      const {
        addField,
        updateField,
        deleteField,
        reorderFields,
        addOption,
        updateOption,
        deleteOption,
        reorderOptions,
        setFields,
      } = result.current

      rerender()

      expect(result.current.addField).toBe(addField)
      expect(result.current.updateField).toBe(updateField)
      expect(result.current.deleteField).toBe(deleteField)
      expect(result.current.reorderFields).toBe(reorderFields)
      expect(result.current.addOption).toBe(addOption)
      expect(result.current.updateOption).toBe(updateOption)
      expect(result.current.deleteOption).toBe(deleteOption)
      expect(result.current.reorderOptions).toBe(reorderOptions)
      expect(result.current.setFields).toBe(setFields)
    })
  })
})
