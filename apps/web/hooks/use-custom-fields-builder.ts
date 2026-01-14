import { useCallback, useReducer } from "react"

import type { CustomFieldType } from "@crocova/types"

import type { CustomFieldFormState, CustomFieldOptionFormState } from "@/types/job-posting"

// Action types
type CustomFieldAction =
  | { type: "ADD_FIELD"; fieldType: CustomFieldType }
  | { type: "UPDATE_FIELD"; id: string; updates: Partial<CustomFieldFormState> }
  | { type: "DELETE_FIELD"; id: string }
  | { type: "REORDER_FIELDS"; activeId: string; overId: string }
  | { type: "ADD_OPTION"; fieldId: string }
  | {
      type: "UPDATE_OPTION"
      fieldId: string
      optionId: string
      updates: Partial<CustomFieldOptionFormState>
    }
  | { type: "DELETE_OPTION"; fieldId: string; optionId: string }
  | { type: "REORDER_OPTIONS"; fieldId: string; activeId: string; overId: string }
  | { type: "SET_FIELDS"; fields: CustomFieldFormState[] }
  | { type: "IMPORT_FIELDS"; fields: CustomFieldFormState[] }

// Generate unique ID
function generateId(): string {
  return `field-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

// Array move helper
function arrayMove<T>(array: T[], fromIndex: number, toIndex: number): T[] {
  const newArray = [...array]
  const [item] = newArray.splice(fromIndex, 1)
  newArray.splice(toIndex, 0, item)
  return newArray
}

// Create new field with default values
function createNewField(fieldType: CustomFieldType, order: number): CustomFieldFormState {
  const needsOptions = fieldType === "RADIO" || fieldType === "DROPDOWN"
  return {
    id: generateId(),
    type: fieldType,
    label: "",
    placeholder: "",
    required: false,
    order,
    options: needsOptions ? [{ id: generateId(), label: "", value: "" }] : [],
  }
}

// Reducer function
function customFieldsReducer(
  state: CustomFieldFormState[],
  action: CustomFieldAction
): CustomFieldFormState[] {
  switch (action.type) {
    case "ADD_FIELD":
      return [...state, createNewField(action.fieldType, state.length)]

    case "UPDATE_FIELD":
      return state.map((field) =>
        field.id === action.id ? { ...field, ...action.updates } : field
      )

    case "DELETE_FIELD": {
      const filtered = state.filter((field) => field.id !== action.id)
      // Recalculate order values after deletion
      return filtered.map((field, index) => ({ ...field, order: index }))
    }

    case "REORDER_FIELDS": {
      const oldIndex = state.findIndex((f) => f.id === action.activeId)
      const newIndex = state.findIndex((f) => f.id === action.overId)
      if (oldIndex === -1 || newIndex === -1) return state
      const reordered = arrayMove(state, oldIndex, newIndex)
      // Update order values after reordering
      return reordered.map((field, index) => ({ ...field, order: index }))
    }

    case "ADD_OPTION":
      return state.map((field) => {
        if (field.id !== action.fieldId) return field
        return {
          ...field,
          options: [...field.options, { id: generateId(), label: "", value: "" }],
        }
      })

    case "UPDATE_OPTION":
      return state.map((field) => {
        if (field.id !== action.fieldId) return field
        return {
          ...field,
          options: field.options.map((opt) =>
            opt.id === action.optionId ? { ...opt, ...action.updates } : opt
          ),
        }
      })

    case "DELETE_OPTION":
      return state.map((field) => {
        if (field.id !== action.fieldId) return field
        return {
          ...field,
          options: field.options.filter((opt) => opt.id !== action.optionId),
        }
      })

    case "REORDER_OPTIONS":
      return state.map((field) => {
        if (field.id !== action.fieldId) return field
        const oldIndex = field.options.findIndex((o) => o.id === action.activeId)
        const newIndex = field.options.findIndex((o) => o.id === action.overId)
        if (oldIndex === -1 || newIndex === -1) return field
        return {
          ...field,
          options: arrayMove(field.options, oldIndex, newIndex),
        }
      })

    case "SET_FIELDS":
      return action.fields

    case "IMPORT_FIELDS":
      return [...state, ...action.fields]

    default:
      return state
  }
}

// Custom hook
export function useCustomFieldsBuilder(initialFields: CustomFieldFormState[] = []) {
  const [fields, dispatch] = useReducer(customFieldsReducer, initialFields)

  const addField = useCallback((fieldType: CustomFieldType) => {
    dispatch({ type: "ADD_FIELD", fieldType })
  }, [])

  const updateField = useCallback((id: string, updates: Partial<CustomFieldFormState>) => {
    dispatch({ type: "UPDATE_FIELD", id, updates })
  }, [])

  const deleteField = useCallback((id: string) => {
    dispatch({ type: "DELETE_FIELD", id })
  }, [])

  const reorderFields = useCallback((activeId: string, overId: string) => {
    dispatch({ type: "REORDER_FIELDS", activeId, overId })
  }, [])

  const addOption = useCallback((fieldId: string) => {
    dispatch({ type: "ADD_OPTION", fieldId })
  }, [])

  const updateOption = useCallback(
    (fieldId: string, optionId: string, updates: Partial<CustomFieldOptionFormState>) => {
      dispatch({ type: "UPDATE_OPTION", fieldId, optionId, updates })
    },
    []
  )

  const deleteOption = useCallback((fieldId: string, optionId: string) => {
    dispatch({ type: "DELETE_OPTION", fieldId, optionId })
  }, [])

  const reorderOptions = useCallback((fieldId: string, activeId: string, overId: string) => {
    dispatch({ type: "REORDER_OPTIONS", fieldId, activeId, overId })
  }, [])

  const setFields = useCallback((fields: CustomFieldFormState[]) => {
    dispatch({ type: "SET_FIELDS", fields })
  }, [])

  const importFields = useCallback((fields: CustomFieldFormState[]) => {
    dispatch({ type: "IMPORT_FIELDS", fields })
  }, [])

  return {
    fields,
    addField,
    updateField,
    deleteField,
    reorderFields,
    addOption,
    updateOption,
    deleteOption,
    reorderOptions,
    setFields,
    importFields,
  }
}
