import { useCallback, useMemo, useReducer } from "react"

import type { CustomFieldType } from "@crocova/types"

import type {
  CustomFieldFormState,
  CustomFieldOptionFormState,
  QuestionGroupReferenceFormState,
  SortableFormItem,
} from "@/types/job-posting"
import { isCustomFieldItem, isQuestionGroupRefItem } from "@/types/job-posting"

// Action types for the unified reducer
type SortableFormItemsAction =
  // Custom field actions
  | { type: "ADD_CUSTOM_FIELD"; fieldType: CustomFieldType }
  | { type: "UPDATE_CUSTOM_FIELD"; id: string; updates: Partial<CustomFieldFormState> }
  // Question group reference actions
  | { type: "ADD_QUESTION_GROUP_REFS"; refs: QuestionGroupReferenceFormState[] }
  // Unified actions
  | { type: "DELETE_ITEM"; id: string }
  | { type: "REORDER_ITEMS"; activeId: string; overId: string }
  | { type: "SET_ITEMS"; items: SortableFormItem[] }
  // Option actions (for custom fields with options)
  | { type: "ADD_OPTION"; fieldId: string }
  | {
      type: "UPDATE_OPTION"
      fieldId: string
      optionId: string
      updates: Partial<CustomFieldOptionFormState>
    }
  | { type: "DELETE_OPTION"; fieldId: string; optionId: string }
  | { type: "REORDER_OPTIONS"; fieldId: string; activeId: string; overId: string }

// Generate unique ID
function generateId(prefix: string = "field"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

// Array move helper
function arrayMove<T>(array: T[], fromIndex: number, toIndex: number): T[] {
  const newArray = [...array]
  const [item] = newArray.splice(fromIndex, 1)
  newArray.splice(toIndex, 0, item)
  return newArray
}

// Create new custom field with default values
function createNewCustomField(fieldType: CustomFieldType, order: number): CustomFieldFormState {
  const needsOptions = fieldType === "RADIO" || fieldType === "DROPDOWN"
  return {
    id: generateId("field"),
    type: fieldType,
    label: "",
    placeholder: "",
    required: false,
    order,
    options: needsOptions ? [{ id: generateId("opt"), label: "", value: "" }] : [],
  }
}

// Recalculate order values after any modification
function recalculateOrders(items: SortableFormItem[]): SortableFormItem[] {
  return items.map((item, index): SortableFormItem => {
    // Update order on both the wrapper and the inner data
    if (isCustomFieldItem(item)) {
      return {
        ...item,
        order: index,
        data: { ...item.data, order: index },
      }
    }
    // Must be questionGroupRef since SortableFormItem is a discriminated union
    return {
      ...item,
      order: index,
      data: { ...item.data, order: index },
    }
  })
}

// Reducer function
function sortableFormItemsReducer(
  state: SortableFormItem[],
  action: SortableFormItemsAction
): SortableFormItem[] {
  switch (action.type) {
    case "ADD_CUSTOM_FIELD": {
      const order = state.length
      const newField = createNewCustomField(action.fieldType, order)
      const newItem: SortableFormItem = {
        itemType: "customField",
        id: newField.id,
        order,
        data: newField,
      }
      return [...state, newItem]
    }

    case "UPDATE_CUSTOM_FIELD":
      return state.map((item) => {
        if (!isCustomFieldItem(item) || item.id !== action.id) return item
        return {
          ...item,
          data: { ...item.data, ...action.updates },
        }
      })

    case "ADD_QUESTION_GROUP_REFS": {
      // Filter out refs that already exist
      const existingGroupIds = new Set(
        state.filter(isQuestionGroupRefItem).map((item) => item.data.questionGroupId)
      )
      const newRefs = action.refs.filter((ref) => !existingGroupIds.has(ref.questionGroupId))

      const newItems: SortableFormItem[] = newRefs.map((ref, index) => ({
        itemType: "questionGroupRef" as const,
        id: ref.id,
        order: state.length + index,
        data: ref,
      }))

      return recalculateOrders([...state, ...newItems])
    }

    case "DELETE_ITEM": {
      const filtered = state.filter((item) => item.id !== action.id)
      return recalculateOrders(filtered)
    }

    case "REORDER_ITEMS": {
      const oldIndex = state.findIndex((item) => item.id === action.activeId)
      const newIndex = state.findIndex((item) => item.id === action.overId)
      if (oldIndex === -1 || newIndex === -1) return state
      const reordered = arrayMove(state, oldIndex, newIndex)
      return recalculateOrders(reordered)
    }

    case "SET_ITEMS":
      return recalculateOrders(action.items)

    case "ADD_OPTION":
      return state.map((item) => {
        if (!isCustomFieldItem(item) || item.id !== action.fieldId) return item
        return {
          ...item,
          data: {
            ...item.data,
            options: [...item.data.options, { id: generateId("opt"), label: "", value: "" }],
          },
        }
      })

    case "UPDATE_OPTION":
      return state.map((item) => {
        if (!isCustomFieldItem(item) || item.id !== action.fieldId) return item
        return {
          ...item,
          data: {
            ...item.data,
            options: item.data.options.map((opt) =>
              opt.id === action.optionId ? { ...opt, ...action.updates } : opt
            ),
          },
        }
      })

    case "DELETE_OPTION":
      return state.map((item) => {
        if (!isCustomFieldItem(item) || item.id !== action.fieldId) return item
        return {
          ...item,
          data: {
            ...item.data,
            options: item.data.options.filter((opt) => opt.id !== action.optionId),
          },
        }
      })

    case "REORDER_OPTIONS":
      return state.map((item) => {
        if (!isCustomFieldItem(item) || item.id !== action.fieldId) return item
        const oldIndex = item.data.options.findIndex((o) => o.id === action.activeId)
        const newIndex = item.data.options.findIndex((o) => o.id === action.overId)
        if (oldIndex === -1 || newIndex === -1) return item
        return {
          ...item,
          data: {
            ...item.data,
            options: arrayMove(item.data.options, oldIndex, newIndex),
          },
        }
      })

    default:
      return state
  }
}

// Custom hook for managing unified sortable form items
export function useSortableFormItems(initialItems: SortableFormItem[] = []) {
  const [items, dispatch] = useReducer(sortableFormItemsReducer, initialItems)

  // Computed values for backward compatibility
  const customFields = useMemo(
    () => items.filter(isCustomFieldItem).map((item) => item.data),
    [items]
  )

  const questionGroupReferences = useMemo(
    () =>
      items.filter(isQuestionGroupRefItem).map((item) => ({
        ...item.data,
        order: item.order,
      })),
    [items]
  )

  // Custom field actions
  const addCustomField = useCallback((fieldType: CustomFieldType) => {
    dispatch({ type: "ADD_CUSTOM_FIELD", fieldType })
  }, [])

  const updateCustomField = useCallback((id: string, updates: Partial<CustomFieldFormState>) => {
    dispatch({ type: "UPDATE_CUSTOM_FIELD", id, updates })
  }, [])

  // Question group reference actions
  const addQuestionGroupRefs = useCallback((refs: QuestionGroupReferenceFormState[]) => {
    dispatch({ type: "ADD_QUESTION_GROUP_REFS", refs })
  }, [])

  // Unified actions
  const deleteItem = useCallback((id: string) => {
    dispatch({ type: "DELETE_ITEM", id })
  }, [])

  const reorderItems = useCallback((activeId: string, overId: string) => {
    dispatch({ type: "REORDER_ITEMS", activeId, overId })
  }, [])

  const setItems = useCallback((newItems: SortableFormItem[]) => {
    dispatch({ type: "SET_ITEMS", items: newItems })
  }, [])

  // Option actions (for custom fields)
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

  return {
    // Unified items array (for DnD)
    items,

    // Computed arrays (for backward compatibility with preview/API)
    customFields,
    questionGroupReferences,

    // Custom field actions
    addCustomField,
    updateCustomField,

    // Question group reference actions
    addQuestionGroupRefs,

    // Unified actions
    deleteItem,
    reorderItems,
    setItems,

    // Option actions
    addOption,
    updateOption,
    deleteOption,
    reorderOptions,
  }
}
