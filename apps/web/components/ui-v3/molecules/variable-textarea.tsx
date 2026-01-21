"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { VariableChip } from "../atoms/variable-chip"

// ==============================================
// Types
// ==============================================

export type VariableCategory = "candidate" | "job" | "interview" | "organization"

export interface VariableDefinition {
  key: string
  label: string
  category: VariableCategory
  example: string
}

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

// ==============================================
// Token Parsing
// ==============================================

function parseTokens(value: string): Token[] {
  const tokens: Token[] = []
  const regex = /\{\{(\w+)\}\}/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(value)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: "text",
        value: value.slice(lastIndex, match.index),
      })
    }
    tokens.push({
      type: "variable",
      key: match[1],
      syntax: match[0],
    })
    lastIndex = regex.lastIndex
  }

  if (lastIndex < value.length) {
    tokens.push({
      type: "text",
      value: value.slice(lastIndex),
    })
  }

  return tokens
}

function serializeTokens(tokens: Token[]): string {
  return tokens.map((t) => (t.type === "text" ? t.value : t.syntax)).join("")
}

// DOM helpers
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

// ==============================================
// Component Props
// ==============================================

export interface VariableTextareaProps {
  readonly value: string
  readonly onChange: (value: string) => void
  readonly variables: VariableDefinition[]
  readonly placeholder?: string
  readonly error?: boolean
  readonly disabled?: boolean
  readonly className?: string
  readonly minHeight?: string
}

// ==============================================
// Main Component
// ==============================================

// eslint-disable-next-line crocova/no-unused-ui-components
export function VariableTextarea({
  value,
  onChange,
  variables,
  placeholder,
  error = false,
  disabled = false,
  className,
  minHeight = "120px",
}: VariableTextareaProps) {
  const t = useTranslations()
  const containerRef = useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const isComposingRef = useRef(false)

  // Autocomplete state
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestionQuery, setSuggestionQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0 })

  // Track internal vs external changes
  const isInternalChange = useRef(false)
  const [renderedValue, setRenderedValue] = useState(value)
  const [contentKey, setContentKey] = useState(0)

  // Sync renderedValue with value only on external changes
  useEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false
      return
    }
    setRenderedValue(value)
    setContentKey((k) => k + 1)
  }, [value])

  const tokens = useMemo(() => parseTokens(renderedValue), [renderedValue])

  // Filter variables for autocomplete
  const filteredVariables = useMemo(() => {
    if (!showSuggestions) return []
    return variables
      .filter(
        (v) =>
          v.key.toLowerCase().includes(suggestionQuery.toLowerCase()) ||
          v.label.toLowerCase().includes(suggestionQuery.toLowerCase())
      )
      .slice(0, 8)
  }, [showSuggestions, suggestionQuery, variables])

  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredVariables.length])

  const isEmpty = !value || value.trim() === ""

  // Get text content from contenteditable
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
          const syntax = el.textContent?.match(/\{\{\w+\}\}/)?.[0] || `{{${el.dataset.variable}}}`
          result += syntax
        } else if (el.tagName === "BR") {
          result += "\n"
        } else if (el.tagName === "DIV" && result.length > 0 && !result.endsWith("\n")) {
          // ContentEditable wraps lines in divs
          result += "\n"
        }
      }
      node = walker.nextNode()
    }

    return result
  }, [])

  // Get text before cursor for autocomplete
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
      if (range.startContainer === node) {
        if (isTextNode(node)) {
          text += (node.textContent || "").slice(0, range.startOffset)
        }
        break
      }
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
      isInternalChange.current = true
      onChange(newValue)
    }

    // Check for {{ autocomplete trigger
    const textBeforeCursor = getTextBeforeCursor()
    const match = textBeforeCursor.match(/\{\{(\w*)$/)

    if (match) {
      setShowSuggestions(true)
      setSuggestionQuery(match[1] || "")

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

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true
  }, [])

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false
    handleInput()
  }, [handleInput])

  const handleFocus = useCallback(() => {
    setIsFocused(true)
  }, [])

  const handleBlur = useCallback(() => {
    setIsFocused(false)
    // Delay hiding suggestions to allow clicks
    setTimeout(() => setShowSuggestions(false), 150)
  }, [])

  const handleRemoveVariable = useCallback(
    (indexToRemove: number) => {
      const newTokens = tokens.filter((_, i) => i !== indexToRemove)
      onChange(serializeTokens(newTokens))
    },
    [tokens, onChange]
  )

  // Select variable from autocomplete
  const selectVariable = useCallback(
    (variable: VariableDefinition) => {
      const syntax = `{{${variable.key}}}`
      const newValue = value.replace(/\{\{\w*$/, syntax)
      onChange(newValue)
      setShowSuggestions(false)
      containerRef.current?.focus()
    },
    [value, onChange]
  )

  // Drag handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "copy"
  }, [])

  const handleDragEnter = useCallback(() => {
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      const text = e.dataTransfer.getData("text/plain")
      if (!text) return

      const container = containerRef.current
      if (!container) return

      const isVariable = /^\{\{(\w+)\}\}$/.test(text)

      if (isVariable) {
        onChange(value + text)
      } else {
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

  // Keyboard handling
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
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
      // Allow Enter for multi-line (don't prevent default)
    },
    [showSuggestions, filteredVariables, selectedIndex, selectVariable]
  )

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData("text/plain")
    document.execCommand("insertText", false, text)
  }, [])

  useEffect(() => {
    const handleDragEnd = () => setIsDragOver(false)
    document.addEventListener("dragend", handleDragEnd)
    return () => document.removeEventListener("dragend", handleDragEnd)
  }, [])

  // Render tokens
  const renderContent = () => {
    if (isEmpty && !isFocused) {
      return null
    }

    return tokens.map((token, index) => {
      if (token.type === "text") {
        // Preserve line breaks
        const parts = token.value.split("\n")
        return parts.map((part, partIndex) => (
          <span key={`text-${index}-${partIndex}`}>
            {partIndex > 0 && <br />}
            {part}
          </span>
        ))
      }
      return (
        <VariableChip
          key={`var-${token.key}-${index}`}
          variableKey={token.key}
          syntax={token.syntax}
          onRemove={() => handleRemoveVariable(index)}
          draggable={!disabled}
        />
      )
    })
  }

  function getBorderClassName() {
    if (error) {
      return "border-red-600 focus:border-red-600 focus:ring-red-600"
    }
    if (isDragOver) {
      return "border-dashed border-purple-500 focus:ring-purple-600"
    }
    return "border-gray-300 focus:border-purple-600 focus:ring-purple-600"
  }

  return (
    <div className={className}>
      {/* Editable Area */}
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
          aria-multiline="true"
          aria-placeholder={placeholder}
          aria-invalid={error}
          aria-disabled={disabled}
          style={{ minHeight }}
          className={cn(
            "font-secondary w-full px-4 py-3 text-base",
            "rounded-sm border bg-white",
            "transition-colors outline-none",
            "focus:ring-2 focus:ring-offset-0",
            "whitespace-pre-wrap",
            getBorderClassName(),
            disabled && "cursor-not-allowed bg-gray-50 opacity-50",
            isEmpty && !isFocused && "text-gray-400"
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

        {/* Autocomplete Popup */}
        {showSuggestions && filteredVariables.length > 0 && (
          <div
            className="fixed z-50 max-h-60 overflow-y-auto rounded-sm border border-gray-200 bg-white py-1 shadow-lg"
            style={{ top: suggestionPosition.top, left: suggestionPosition.left }}
          >
            {filteredVariables.map((variable, index) => (
              <Button
                key={variable.key}
                type="button"
                variant="ghost"
                onMouseDown={(e) => {
                  e.preventDefault()
                  selectVariable(variable)
                }}
                className={cn(
                  "flex h-auto w-full flex-col items-start gap-0.5 px-3 py-2 text-left transition-colors",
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
                  {`{{${variable.key}}}`}
                </span>
                <span className="text-xs text-gray-500">{variable.label}</span>
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Subtle hint */}
      <p className="mt-1.5 text-xs text-gray-400">{t("interviewTemplates.variableHint")}</p>
    </div>
  )
}
