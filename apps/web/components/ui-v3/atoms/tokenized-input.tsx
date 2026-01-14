"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { EMAIL_VARIABLES, type EmailVariable } from "@/types/email-template"

import { VariableChip } from "./variable-chip"

// Token types for parsing
interface TextToken {
  type: "text"
  value: string
}

interface VariableToken {
  type: "variable"
  key: string
  syntax: string
}

type Token = TextToken | VariableToken

// Parse string into tokens
function parseTokens(value: string): Token[] {
  const tokens: Token[] = []
  const regex = /\{\{(\w+)\}\}/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(value)) !== null) {
    // Add text before the variable
    if (match.index > lastIndex) {
      tokens.push({
        type: "text",
        value: value.slice(lastIndex, match.index),
      })
    }
    // Add the variable
    tokens.push({
      type: "variable",
      key: match[1],
      syntax: match[0],
    })
    lastIndex = regex.lastIndex
  }

  // Add remaining text
  if (lastIndex < value.length) {
    tokens.push({
      type: "text",
      value: value.slice(lastIndex),
    })
  }

  return tokens
}

// Serialize tokens back to string
function serializeTokens(tokens: Token[]): string {
  return tokens.map((t) => (t.type === "text" ? t.value : t.syntax)).join("")
}

// DOM traversal helpers for getTextBeforeCursor
function isTextNode(node: Node): node is Text {
  return node.nodeType === Node.TEXT_NODE
}

function isElementNode(node: Node): node is HTMLElement {
  return node.nodeType === Node.ELEMENT_NODE
}

function getNodeTextContent(node: Node): string {
  if (isTextNode(node)) {
    return node.textContent || ""
  }
  if (isElementNode(node) && node.dataset.variable) {
    return `{{${node.dataset.variable}}}`
  }
  return ""
}

function isNodePastCursor(node: Node, rangeStartContainer: Node): boolean {
  const pos = rangeStartContainer.compareDocumentPosition(node)
  return Boolean(pos & Node.DOCUMENT_POSITION_FOLLOWING)
}

export interface TokenizedInputProps {
  readonly value: string
  readonly onChange: (value: string) => void
  readonly placeholder?: string
  readonly error?: boolean
  readonly disabled?: boolean
  readonly className?: string
  readonly onFocus?: () => void
  readonly onBlur?: () => void
}

export function TokenizedInput({
  value,
  onChange,
  placeholder,
  error = false,
  disabled = false,
  className,
  onFocus,
  onBlur,
}: TokenizedInputProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const isComposingRef = useRef(false)

  // Autocomplete state
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestionQuery, setSuggestionQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0 })

  // Track internal vs external changes to prevent cursor jumping
  const isInternalChange = useRef(false)

  // Store rendered value separately - only update on external changes
  const [renderedValue, setRenderedValue] = useState(value)

  // Key that changes only on external changes - forces re-mount instead of reconciliation
  const [contentKey, setContentKey] = useState(0)

  // Sync renderedValue with value only on external changes
  useEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false
      return
    }
    // External change - update rendered value and force re-mount
    setRenderedValue(value)
    setContentKey((k) => k + 1)
  }, [value])

  // Parse tokens from renderedValue (not value) to avoid re-render on typing
  const tokens = useMemo(() => parseTokens(renderedValue), [renderedValue])

  // Filter variables for autocomplete
  const filteredVariables = useMemo(() => {
    if (!showSuggestions) return []
    return EMAIL_VARIABLES.filter(
      (v) =>
        v.key.toLowerCase().includes(suggestionQuery.toLowerCase()) ||
        v.label.toLowerCase().includes(suggestionQuery.toLowerCase())
    ).slice(0, 8)
  }, [showSuggestions, suggestionQuery])

  // Reset selected index when filtered list changes
  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredVariables.length])

  // Check if the input is empty (for placeholder display)
  const isEmpty = !value || value.trim() === ""

  // Get text content from contenteditable, preserving variable markers
  const getValueFromDOM = useCallback(() => {
    const container = containerRef.current
    if (!container) return ""

    let result = ""
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_ALL, null)

    let node: Node | null = walker.currentNode
    while (node) {
      if (node.nodeType === Node.TEXT_NODE) {
        result += node.textContent || ""
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement
        if (el.dataset.variable) {
          // This is a variable chip - use the syntax from data attribute
          const syntax = el.textContent?.match(/\{\{\w+\}\}/)?.[0] || `{{${el.dataset.variable}}}`
          result += syntax
        }
      }
      node = walker.nextNode()
    }

    return result
  }, [])

  // Get text before cursor for autocomplete detection
  const getTextBeforeCursor = useCallback(() => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return ""

    const range = selection.getRangeAt(0)
    const container = containerRef.current
    if (!container) return ""

    let text = ""
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_ALL, null)
    let node: Node | null = walker.currentNode

    while (node) {
      // Stop at cursor position
      if (range.startContainer === node) {
        if (isTextNode(node)) {
          text += (node.textContent || "").slice(0, range.startOffset)
        }
        break
      }

      // Stop if node is after cursor
      if (isNodePastCursor(node, range.startContainer)) break

      text += getNodeTextContent(node)
      node = walker.nextNode()
    }

    return text
  }, [])

  // Handle input changes
  const handleInput = useCallback(() => {
    if (isComposingRef.current) return

    const newValue = getValueFromDOM()
    if (newValue !== renderedValue) {
      // Mark as internal change to prevent re-render loop
      isInternalChange.current = true
      onChange(newValue)
    }

    // Check for {{ autocomplete trigger
    const textBeforeCursor = getTextBeforeCursor()
    const match = textBeforeCursor.match(/\{\{(\w*)$/)

    if (match) {
      setShowSuggestions(true)
      setSuggestionQuery(match[1] || "")

      // Get cursor position for popup placement
      const selection = window.getSelection()
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0)
        const rect = range.getBoundingClientRect()
        setSuggestionPosition({ top: rect.bottom + 4, left: rect.left })
      }
    } else {
      setShowSuggestions(false)
    }
  }, [getValueFromDOM, getTextBeforeCursor, renderedValue, onChange])

  // Handle composition (for IME input)
  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true
  }, [])

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false
    handleInput()
  }, [handleInput])

  // Handle focus
  const handleFocus = useCallback(() => {
    setIsFocused(true)
    onFocus?.()
  }, [onFocus])

  // Handle blur
  const handleBlur = useCallback(() => {
    setIsFocused(false)
    onBlur?.()
  }, [onBlur])

  // Handle removing a variable
  const handleRemoveVariable = useCallback(
    (indexToRemove: number) => {
      const newTokens = tokens.filter((_, i) => i !== indexToRemove)
      onChange(serializeTokens(newTokens))
    },
    [tokens, onChange]
  )

  // Handle selecting a variable from autocomplete
  const selectVariable = useCallback(
    (variable: EmailVariable) => {
      // Replace the {{ and any partial query with the full variable syntax
      const newValue = value.replace(/\{\{\w*$/, variable.syntax)
      onChange(newValue)
      setShowSuggestions(false)
    },
    [value, onChange]
  )

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "copy"
  }, [])

  // Handle drag enter
  const handleDragEnter = useCallback(() => {
    setIsDragOver(true)
  }, [])

  // Handle drag leave
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }, [])

  // Handle drop
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      const text = e.dataTransfer.getData("text/plain")
      if (!text) return

      const container = containerRef.current
      if (!container) return

      // Check if this is a variable pattern like {{variableName}}
      const isVariable = /^\{\{(\w+)\}\}$/.test(text)

      if (isVariable) {
        // For variables: directly update value (don't use execCommand)
        // This ensures proper re-render with chip via useEffect
        onChange(value + text)
      } else {
        // For regular text: use existing DOM insertion logic
        let range: Range | null = null
        if (document.caretRangeFromPoint) {
          range = document.caretRangeFromPoint(e.clientX, e.clientY)
        }

        if (range && container.contains(range.startContainer)) {
          const selection = window.getSelection()
          selection?.removeAllRanges()
          selection?.addRange(range)
          document.execCommand("insertText", false, text)
          const newValue = getValueFromDOM()
          onChange(newValue)
        } else {
          onChange(value + text)
        }
      }

      container.focus()
    },
    [value, onChange, getValueFromDOM]
  )

  // Handle keydown for special behaviors
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Handle autocomplete navigation
      if (showSuggestions && filteredVariables.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          setSelectedIndex((i) => (i + 1) % filteredVariables.length)
          return
        }
        if (e.key === "ArrowUp") {
          e.preventDefault()
          setSelectedIndex((i) => (i - 1 + filteredVariables.length) % filteredVariables.length)
          return
        }
        if (e.key === "Enter" || e.key === "Tab") {
          e.preventDefault()
          selectVariable(filteredVariables[selectedIndex])
          return
        }
        if (e.key === "Escape") {
          e.preventDefault()
          setShowSuggestions(false)
          return
        }
      }

      // Prevent Enter from creating new lines (single line input)
      if (e.key === "Enter") {
        e.preventDefault()
      }
    },
    [showSuggestions, filteredVariables, selectedIndex, selectVariable]
  )

  // Handle paste - sanitize to plain text
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData("text/plain")
    document.execCommand("insertText", false, text)
  }, [])

  // Reset drag state on global dragend
  useEffect(() => {
    const handleDragEnd = () => setIsDragOver(false)
    document.addEventListener("dragend", handleDragEnd)
    return () => document.removeEventListener("dragend", handleDragEnd)
  }, [])

  // Render tokens to DOM
  const renderContent = () => {
    if (isEmpty && !isFocused) {
      return null
    }

    return tokens.map((token, index) => {
      if (token.type === "text") {
        return token.value
      }
      return (
        <VariableChip
          key={`token-${token.key}-${index}`}
          variableKey={token.key}
          syntax={token.syntax}
          onRemove={() => handleRemoveVariable(index)}
          draggable={!disabled}
        />
      )
    })
  }

  // Get border className based on error and drag state
  function getBorderClassName() {
    if (error) {
      return "border-red-600 focus:border-red-600 focus:ring-red-600"
    }
    if (isDragOver) {
      return "border-dashed border-purple-500 focus:ring-purple-600"
    }
    return "border-dashed border-gray-300 focus:border-purple-600 focus:ring-purple-600"
  }

  return (
    <div className="relative">
      <div
        key={contentKey}
        ref={containerRef}
        contentEditable={!disabled}
        suppressContentEditableWarning
        onInput={handleInput}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        role="textbox"
        aria-placeholder={placeholder}
        aria-invalid={error}
        aria-disabled={disabled}
        className={cn(
          "font-secondary min-h-[48px] w-full px-4 py-3 text-base",
          "rounded-sm border bg-white",
          "transition-colors outline-none",
          "focus:ring-2 focus:ring-offset-0",
          // Border styles
          getBorderClassName(),
          // Disabled state
          disabled && "cursor-not-allowed bg-gray-50 opacity-50",
          // Empty state for placeholder positioning
          isEmpty && !isFocused && "text-gray-400",
          className
        )}
      >
        {renderContent()}
      </div>

      {/* Placeholder */}
      {isEmpty && !isFocused && placeholder && (
        <div
          className="pointer-events-none absolute top-0 left-0 px-4 py-3 text-base text-gray-400"
          aria-hidden="true"
        >
          {placeholder}
        </div>
      )}

      {/* Variable Autocomplete Popup */}
      {showSuggestions && filteredVariables.length > 0 && (
        <div
          className="fixed z-50 max-h-60 overflow-y-auto rounded-sm border border-gray-200 bg-white py-1 shadow-lg"
          style={{ top: suggestionPosition.top, left: suggestionPosition.left }}
        >
          {filteredVariables.map((variable, index) => (
            <button
              key={variable.key}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault() // Prevent blur
                selectVariable(variable)
              }}
              className={cn(
                "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors",
                index === selectedIndex ? "bg-purple-50" : "hover:bg-gray-50"
              )}
            >
              <span
                className={cn(
                  "inline-block w-fit rounded-full px-2 py-0.5 text-xs font-medium",
                  index === selectedIndex
                    ? "bg-purple-200 text-purple-800"
                    : "bg-purple-100 text-purple-700"
                )}
              >
                {variable.syntax}
              </span>
              <span className="text-xs text-gray-500">{variable.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
