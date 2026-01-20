"use client"

import * as React from "react"

import { InputRule, mergeAttributes, Node as TiptapNode } from "@tiptap/core"
import { Color } from "@tiptap/extension-color"
import Highlight from "@tiptap/extension-highlight"
import Link from "@tiptap/extension-link"
import Placeholder from "@tiptap/extension-placeholder"
import TextAlign from "@tiptap/extension-text-align"
import { TextStyle } from "@tiptap/extension-text-style"
import Underline from "@tiptap/extension-underline"
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  type Editor,
} from "@tiptap/react"
// ============================================================================
// Variable Node View - Interactive chip with delete button
// ============================================================================
import type { NodeViewProps } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { EMAIL_VARIABLES, type EmailVariable } from "@/types/email-template"

// ============================================================================
// Pre-process HTML to convert {{variableName}} patterns to span elements
// ============================================================================

/**
 * Pre-process HTML to convert {{variableName}} patterns to
 * <span data-variable="variableName">{{variableName}}</span>
 * so TipTap's parseHTML() can recognize them as variableMention nodes.
 *
 * IMPORTANT: Variables inside HTML attributes (like href="{{var}}") are NOT converted
 * to spans, as that would create invalid HTML. These are handled by replaceVariables()
 * during preview rendering.
 */
function preprocessVariables(html: string): string {
  if (!html) return html

  return html.replace(/\{\{(\w+)\}\}/g, (match, varName, offset, fullString) => {
    // Check if this variable is inside an HTML attribute value
    // Look backwards for =" without encountering > (which would mean we exited the tag)
    const beforeMatch = fullString.substring(Math.max(0, offset - 50), offset)
    const lastQuoteIndex = beforeMatch.lastIndexOf('="')
    const lastTagClose = beforeMatch.lastIndexOf(">")

    // If we found =" and it's after the last >, we're inside an attribute value
    if (lastQuoteIndex !== -1 && lastQuoteIndex > lastTagClose) {
      // Don't convert - leave as plain {{variable}} for later replacement in preview
      return match
    }

    // Convert to span for TipTap to recognize as variable node
    return `<span data-variable="${varName}">{{${varName}}}</span>`
  })
}

function VariableNodeView({ node, deleteNode }: NodeViewProps) {
  const variableKey = node.attrs.name as string
  const syntax = `{{${variableKey}}}`

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    deleteNode()
  }

  return (
    <NodeViewWrapper as="span" className="inline">
      <span
        contentEditable={false}
        className={cn(
          "variable-chip group/chip relative inline-flex items-center gap-1",
          "mx-0.5 rounded-full px-2 py-0.5",
          "bg-purple-100 text-purple-700",
          "text-xs font-medium whitespace-nowrap",
          "cursor-pointer select-none",
          "transition-all duration-150",
          "hover:bg-purple-200"
        )}
      >
        <span className="pointer-events-none">{syntax}</span>
        <button
          type="button"
          onClick={handleRemove}
          className={cn(
            "absolute -top-1 -right-1",
            "flex h-3.5 w-3.5 items-center justify-center rounded-full",
            "bg-red-100 text-red-500",
            "opacity-0 transition-opacity group-hover/chip:opacity-100",
            "hover:bg-red-200 hover:text-red-600",
            "focus:ring-1 focus:ring-red-400 focus:outline-none"
          )}
          aria-label={`Remove ${syntax}`}
        >
          <svg
            className="h-2.5 w-2.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </span>
    </NodeViewWrapper>
  )
}

// ============================================================================
// Variable Mention Extension - Styles {{variableName}} as interactive pills
// ============================================================================
const VariableMention = TiptapNode.create({
  name: "variableMention",
  group: "inline",
  inline: true,
  atom: true, // Non-editable, deleted as unit

  addAttributes() {
    return {
      name: { default: null },
    }
  },

  parseHTML() {
    return [
      {
        tag: "span[data-variable]",
        getAttrs: (element) => {
          if (typeof element === "string") return false
          return { name: element.getAttribute("data-variable") }
        },
      },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    // Still needed for copy/paste and serialization
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-variable": node.attrs.name,
        class: "variable-mention",
      }),
      `{{${node.attrs.name}}}`,
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(VariableNodeView)
  },

  addInputRules() {
    return [
      new InputRule({
        find: /\{\{(\w+)\}\}$/,
        handler: ({ state, range, match }) => {
          const { tr } = state
          const name = match[1]
          if (name) {
            tr.replaceWith(range.from, range.to, this.type.create({ name }))
          }
        },
      }),
    ]
  },
})

// ============================================================================
// Toolbar Button Component
// ============================================================================
interface ToolbarButtonProps {
  readonly onClick: () => void
  readonly active?: boolean
  readonly disabled?: boolean
  readonly children: React.ReactNode
  readonly title?: string
}

function ToolbarButton({ onClick, active, disabled, children, title }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "rounded-sm p-1.5 transition-colors",
        "hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50",
        active && "bg-purple-100 text-purple-700"
      )}
    >
      {children}
    </button>
  )
}

// ============================================================================
// Dropdown Component (Custom styled matching app design)
// ============================================================================
interface DropdownOption {
  value: string
  label: string
  icon?: React.ReactNode
}

interface ToolbarDropdownProps {
  readonly options: DropdownOption[]
  readonly value: string
  readonly onChange: (value: string) => void
  readonly title?: string
  readonly className?: string
}

function ToolbarDropdown({ options, value, onChange, title, className }: ToolbarDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const selectedOption = options.find((opt) => opt.value === value) || options[0]

  // Close on outside click
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Close on Escape
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={title}
        className={cn(
          "flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-sm",
          "border border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500",
          "font-medium text-gray-700 transition-colors"
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">{selectedOption.label}</span>
        <svg
          className={cn(
            "h-3.5 w-3.5 flex-shrink-0 text-gray-500 transition-transform",
            isOpen && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 absolute left-0 z-50 mt-1.5 min-w-full origin-top-left duration-150">
          <div
            className="ring-opacity-5 min-w-[120px] rounded-sm border border-gray-200 bg-white py-1 shadow-lg ring-1 ring-black"
            role="listbox"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setIsOpen(false)
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm transition-colors",
                  option.value === value
                    ? "bg-purple-50 font-medium text-purple-700"
                    : "text-gray-700 hover:bg-gray-50"
                )}
                role="option"
                aria-selected={option.value === value}
              >
                <span>{option.label}</span>
                {option.value === value && (
                  <svg
                    className="h-4 w-4 flex-shrink-0 text-purple-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Color Picker Button
// ============================================================================
interface ColorPickerProps {
  readonly color: string
  readonly onChange: (color: string) => void
  readonly title?: string
  readonly icon: React.ReactNode
}

const PRESET_COLORS = [
  "#000000",
  "#374151",
  "#6B7280",
  "#9CA3AF",
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
]

function ColorPicker({ color, onChange, title, icon }: ColorPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={title}
        className={cn(
          "rounded-sm p-1.5 transition-colors",
          "hover:bg-gray-100",
          "flex items-center gap-1"
        )}
      >
        {icon}
        <div
          className="h-2 w-4 rounded-sm border border-gray-300"
          style={{ backgroundColor: color || "#000000" }}
        />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 grid grid-cols-4 gap-1 rounded-sm border border-gray-200 bg-white p-2 shadow-lg">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                onChange(c)
                setIsOpen(false)
              }}
              className={cn(
                "h-6 w-6 rounded border-2 transition-transform hover:scale-110",
                color === c ? "border-purple-500" : "border-transparent"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Toolbar Divider
// ============================================================================
function ToolbarDivider() {
  return <div className="mx-1 h-6 w-px bg-gray-200" />
}

// ============================================================================
// Editor Toolbar Component
// ============================================================================
interface EditorToolbarProps {
  readonly editor: Editor | null
}

function EditorToolbar({ editor }: EditorToolbarProps) {
  const t = useTranslations()
  if (!editor) return null

  // Get current heading level
  const getHeadingValue = () => {
    if (editor.isActive("heading", { level: 1 })) return "h1"
    if (editor.isActive("heading", { level: 2 })) return "h2"
    if (editor.isActive("heading", { level: 3 })) return "h3"
    if (editor.isActive("heading", { level: 4 })) return "h4"
    return "p"
  }

  // Get current alignment
  const getAlignValue = () => {
    if (editor.isActive({ textAlign: "center" })) return "center"
    if (editor.isActive({ textAlign: "right" })) return "right"
    if (editor.isActive({ textAlign: "justify" })) return "justify"
    return "left"
  }

  const headingOptions: DropdownOption[] = [
    { value: "p", label: t("editor.paragraph") },
    { value: "h1", label: t("editor.heading1") },
    { value: "h2", label: t("editor.heading2") },
    { value: "h3", label: t("editor.heading3") },
    { value: "h4", label: t("editor.heading4") },
  ]

  const alignOptions: DropdownOption[] = [
    { value: "left", label: t("editor.alignLeft") },
    { value: "center", label: t("editor.alignCenter") },
    { value: "right", label: t("editor.alignRight") },
    { value: "justify", label: t("editor.alignJustify") },
  ]

  const handleHeadingChange = (value: string) => {
    if (value === "p") {
      editor.chain().focus().setParagraph().run()
    } else {
      const level = parseInt(value.replace("h", "")) as 1 | 2 | 3 | 4
      editor.chain().focus().toggleHeading({ level }).run()
    }
  }

  const handleAlignChange = (value: string) => {
    editor.chain().focus().setTextAlign(value).run()
  }

  return (
    <div className="sticky top-4 z-[5] flex flex-wrap items-center gap-0.5 rounded-t-sm border-b border-gray-200 bg-gray-50 px-2 py-1.5">
      {/* Undo/Redo */}
      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title={t("editor.undo")}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
          />
        </svg>
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title={t("editor.redo")}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
          />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Heading/Text Style Dropdown */}
      <ToolbarDropdown
        options={headingOptions}
        value={getHeadingValue()}
        onChange={handleHeadingChange}
        title={t("editor.textStyle")}
        className="min-w-[100px]"
      />

      <ToolbarDivider />

      {/* Text Formatting */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title={t("editor.bold")}
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
          <path d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title={t("editor.italic")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <line x1="19" y1="4" x2="10" y2="4" />
          <line x1="14" y1="20" x2="5" y2="20" />
          <line x1="15" y1="4" x2="9" y2="20" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
        title={t("editor.underline")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M6 3v7a6 6 0 006 6 6 6 0 006-6V3" />
          <line x1="4" y1="21" x2="20" y2="21" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
        title={t("editor.strikethrough")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M16 4H9a3 3 0 00-3 3 3 3 0 003 3h6" />
          <path d="M8 20h7a3 3 0 003-3 3 3 0 00-3-3H6" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Text Alignment */}
      <ToolbarDropdown
        options={alignOptions}
        value={getAlignValue()}
        onChange={handleAlignChange}
        title={t("editor.textAlign")}
        className="min-w-[90px]"
      />

      <ToolbarDivider />

      {/* Lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title={t("editor.bulletList")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <line x1="9" y1="6" x2="20" y2="6" />
          <line x1="9" y1="12" x2="20" y2="12" />
          <line x1="9" y1="18" x2="20" y2="18" />
          <circle cx="5" cy="6" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="5" cy="18" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title={t("editor.numberedList")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <line x1="10" y1="6" x2="20" y2="6" />
          <line x1="10" y1="12" x2="20" y2="12" />
          <line x1="10" y1="18" x2="20" y2="18" />
          <text x="4" y="8" fontSize="7" fill="currentColor" stroke="none" fontFamily="system-ui">
            1
          </text>
          <text x="4" y="14" fontSize="7" fill="currentColor" stroke="none" fontFamily="system-ui">
            2
          </text>
          <text x="4" y="20" fontSize="7" fill="currentColor" stroke="none" fontFamily="system-ui">
            3
          </text>
        </svg>
      </ToolbarButton>

      {/* Indent/Outdent for lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().liftListItem("listItem").run()}
        disabled={!editor.can().liftListItem("listItem")}
        title={t("editor.outdent")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M21 6H11M21 12H11M21 18H11M7 12l-4-4m0 0l4-4M3 8v8" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().sinkListItem("listItem").run()}
        disabled={!editor.can().sinkListItem("listItem")}
        title={t("editor.indent")}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M21 6H11M21 12H11M21 18H11M3 12l4-4m0 0l-4-4M7 8v8" />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Link */}
      <ToolbarButton
        onClick={() => {
          const previousUrl = editor.getAttributes("link").href
          const url = window.prompt(t("editor.enterUrl"), previousUrl)
          if (url === null) return
          if (url === "") {
            editor.chain().focus().unsetLink().run()
            return
          }
          editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
        }}
        active={editor.isActive("link")}
        title={t("editor.addLink")}
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
          <path d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Colors */}
      <ColorPicker
        color={editor.getAttributes("textStyle").color || "#000000"}
        onChange={(color) => editor.chain().focus().setColor(color).run()}
        title={t("editor.textColor")}
        icon={
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M4 20h16M9.5 4L4 16h3l1-3h8l1 3h3L14.5 4h-5z" />
          </svg>
        }
      />

      <ColorPicker
        color={editor.getAttributes("highlight").color || "#FBBF24"}
        onChange={(color) => editor.chain().focus().toggleHighlight({ color }).run()}
        title={t("editor.highlight")}
        icon={
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        }
      />
    </div>
  )
}

// ============================================================================
// Main Rich Text Editor Component
// ============================================================================
export interface RichTextEditorRef {
  editor: Editor | null
}

export interface RichTextEditorProps {
  readonly value: string
  readonly onChange: (html: string) => void
  readonly placeholder?: string
  readonly error?: boolean
  readonly disabled?: boolean
  readonly className?: string
  readonly minHeight?: string
  readonly onFocus?: () => void
  readonly onVariableClick?: (variableKey: string) => void
}

const RichTextEditor = React.forwardRef<RichTextEditorRef, RichTextEditorProps>(
  (
    {
      value,
      onChange,
      placeholder = "Start writing...",
      error,
      disabled,
      className,
      minHeight = "200px",
      onFocus,
      onVariableClick,
    },
    ref
  ) => {
    // Track whether changes are internal (from typing) vs external (from parent)
    const isInternalChange = React.useRef(false)

    // Autocomplete state
    const [showSuggestions, setShowSuggestions] = React.useState(false)
    const [suggestionQuery, setSuggestionQuery] = React.useState("")
    const [selectedIndex, setSelectedIndex] = React.useState(0)
    const [suggestionPosition, setSuggestionPosition] = React.useState({ top: 0, left: 0 })

    // Filter variables for autocomplete
    const filteredVariables = React.useMemo(() => {
      if (!showSuggestions) return []
      return EMAIL_VARIABLES.filter(
        (v) =>
          v.key.toLowerCase().includes(suggestionQuery.toLowerCase()) ||
          v.label.toLowerCase().includes(suggestionQuery.toLowerCase())
      ).slice(0, 8)
    }, [showSuggestions, suggestionQuery])

    // Reset selected index when filtered list changes
    React.useEffect(() => {
      setSelectedIndex(0)
    }, [filteredVariables.length])

    // Refs for accessing current state in event handlers (avoids stale closures)
    const showSuggestionsRef = React.useRef(showSuggestions)
    const filteredVariablesRef = React.useRef(filteredVariables)
    const selectedIndexRef = React.useRef(selectedIndex)

    React.useEffect(() => {
      showSuggestionsRef.current = showSuggestions
      filteredVariablesRef.current = filteredVariables
      selectedIndexRef.current = selectedIndex
    }, [showSuggestions, filteredVariables, selectedIndex])

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          heading: {
            levels: [1, 2, 3, 4],
          },
          bulletList: {
            keepMarks: true,
            keepAttributes: true,
            HTMLAttributes: {
              class: "list-disc pl-6 my-2",
            },
          },
          orderedList: {
            keepMarks: true,
            keepAttributes: true,
            HTMLAttributes: {
              class: "list-decimal pl-6 my-2",
            },
          },
          listItem: {
            HTMLAttributes: {
              class: "my-1",
            },
          },
        }),
        VariableMention,
        Placeholder.configure({
          placeholder,
        }),
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: "text-purple-600 underline hover:text-purple-800",
          },
        }),
        TextAlign.configure({
          types: ["heading", "paragraph"],
        }),
        Underline,
        Highlight.configure({
          multicolor: true,
        }),
        TextStyle,
        Color,
      ],
      content: preprocessVariables(value),
      editable: !disabled,
      immediatelyRender: false,
      onUpdate: ({ editor }) => {
        isInternalChange.current = true
        onChange(editor.getHTML())

        // Check for {{ autocomplete trigger
        const { from } = editor.state.selection
        const textBefore = editor.state.doc.textBetween(Math.max(0, from - 50), from, "\n")
        const match = textBefore.match(/\{\{(\w*)$/)

        if (match) {
          setShowSuggestions(true)
          setSuggestionQuery(match[1] || "")

          // Get cursor position for popup
          const coords = editor.view.coordsAtPos(from)
          setSuggestionPosition({ top: coords.bottom + 4, left: coords.left })
        } else {
          setShowSuggestions(false)
        }
      },
      onFocus: () => {
        onFocus?.()
      },
      editorProps: {
        handleKeyDown: (_view, event) => {
          if (showSuggestionsRef.current && filteredVariablesRef.current.length > 0) {
            if (event.key === "ArrowDown") {
              event.preventDefault()
              setSelectedIndex((i) => (i + 1) % filteredVariablesRef.current.length)
              return true
            }
            if (event.key === "ArrowUp") {
              event.preventDefault()
              setSelectedIndex(
                (i) =>
                  (i - 1 + filteredVariablesRef.current.length) %
                  filteredVariablesRef.current.length
              )
              return true
            }
            if (event.key === "Enter" || event.key === "Tab") {
              event.preventDefault()
              const variable = filteredVariablesRef.current[selectedIndexRef.current]
              if (variable) {
                // Will call selectVariable after editor is available
                setTimeout(() => {
                  const ed = _view.state
                  const { from } = ed.selection
                  const textBefore = ed.doc.textBetween(Math.max(0, from - 50), from, "\n")
                  const match = textBefore.match(/\{\{(\w*)$/)
                  if (match && _view.dispatch) {
                    const deleteFrom = from - match[0].length
                    _view.dispatch(
                      _view.state.tr
                        .delete(deleteFrom, from)
                        .insert(
                          deleteFrom,
                          _view.state.schema.nodes.variableMention.create({ name: variable.key })
                        )
                    )
                  }
                  setShowSuggestions(false)
                }, 0)
              }
              return true
            }
            if (event.key === "Escape") {
              event.preventDefault()
              setShowSuggestions(false)
              return true
            }
          }
          return false
        },
        attributes: {
          class: cn(
            "max-w-none focus:outline-none min-h-[inherit]",
            // Heading styles
            "[&_h1]:font-primary [&_h2]:font-primary [&_h3]:font-primary [&_h4]:font-primary",
            "[&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h4]:font-semibold",
            "[&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-900 [&_h4]:text-gray-900",
            "[&_h1]:text-2xl [&_h1]:mt-6 [&_h1]:mb-4",
            "[&_h2]:text-xl [&_h2]:mt-5 [&_h2]:mb-3",
            "[&_h3]:text-lg [&_h3]:mt-4 [&_h3]:mb-2",
            "[&_h4]:text-base [&_h4]:mt-3 [&_h4]:mb-2",
            // Paragraph styles
            "[&_p]:my-2 [&_p]:leading-relaxed",
            // List styles
            "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2",
            "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2",
            "[&_li]:my-1 [&_li]:pl-1",
            // Link styles
            "[&_a]:text-purple-600 [&_a]:underline hover:[&_a]:text-purple-800"
          ),
        },
      },
    })

    // Update editor content when value prop changes externally (not from typing)
    React.useEffect(() => {
      // Skip if this change came from internal typing
      if (isInternalChange.current) {
        isInternalChange.current = false
        return
      }

      if (editor) {
        const processedValue = preprocessVariables(value)
        editor.commands.setContent(processedValue)
      }
    }, [value, editor])

    // Expose editor instance through ref
    React.useImperativeHandle(ref, () => ({
      editor,
    }))

    // Drag-over state for visual feedback
    const [isDragOver, setIsDragOver] = React.useState(false)

    // Reset drag state when drag ends anywhere (fixes stuck cursor)
    React.useEffect(() => {
      const handleDragEnd = () => setIsDragOver(false)
      document.addEventListener("dragend", handleDragEnd)
      return () => document.removeEventListener("dragend", handleDragEnd)
    }, [])

    // Handle drop for dragged variables
    const handleDrop = React.useCallback(
      (e: React.DragEvent) => {
        setIsDragOver(false)
        const text = e.dataTransfer.getData("text/plain")
        if (text && editor) {
          e.preventDefault()

          // Check if this is a variable pattern like {{variableName}}
          const variableMatch = text.match(/^\{\{(\w+)\}\}$/)
          if (variableMatch) {
            // Insert as variableMention node (creates chip)
            const variableName = variableMatch[1]
            editor
              .chain()
              .focus()
              .insertContent({
                type: "variableMention",
                attrs: { name: variableName },
              })
              .run()
          } else {
            // Regular text - insert as-is
            editor.chain().focus().insertContent(text).run()
          }
        }
      },
      [editor]
    )

    const handleDragOver = React.useCallback((e: React.DragEvent) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = "copy"
    }, [])

    const handleDragEnter = React.useCallback(() => {
      setIsDragOver(true)
      editor?.commands.focus()
    }, [editor])

    const handleDragLeave = React.useCallback((e: React.DragEvent) => {
      // Only set false if leaving the container entirely
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setIsDragOver(false)
      }
    }, [])

    // Handle selecting a variable from autocomplete (for click)
    const selectVariable = React.useCallback(
      (variable: EmailVariable) => {
        if (!editor) return

        const { from } = editor.state.selection
        const textBefore = editor.state.doc.textBetween(Math.max(0, from - 50), from, "\n")
        const match = textBefore.match(/\{\{(\w*)$/)

        if (match) {
          const deleteFrom = from - match[0].length
          editor
            .chain()
            .focus()
            .deleteRange({ from: deleteFrom, to: from })
            .insertContent({
              type: "variableMention",
              attrs: { name: variable.key },
            })
            .run()
        }
        setShowSuggestions(false)
      },
      [editor]
    )

    // Get border className based on error and drag state
    function getBorderClassName() {
      if (error) {
        return "border-red-600 focus-within:ring-red-600"
      }
      if (isDragOver) {
        return "border-dashed border-purple-500 focus-within:ring-purple-600"
      }
      return "border-dashed border-gray-300 focus-within:border-purple-600 focus-within:ring-purple-600"
    }

    return (
      <>
        <div
          className={cn(
            "font-secondary w-full rounded-sm border bg-white transition-colors",
            "focus-within:ring-2 focus-within:ring-offset-0",
            getBorderClassName(),
            disabled && "cursor-not-allowed opacity-50",
            className
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onClick={(e) => {
            // Handle clicks on variable chips using event delegation
            if (onVariableClick) {
              const target = e.target as HTMLElement
              const chip = target.closest(".variable-chip")
              if (chip) {
                // Extract variable key from the chip's text content (e.g., "{{variableName}}")
                const text = chip.textContent || ""
                const match = text.match(/\{\{(\w+)\}\}/)
                if (match?.[1]) {
                  onVariableClick(match[1])
                }
              }
            }
          }}
        >
          <EditorToolbar editor={editor} />
          <EditorContent editor={editor} className="px-4 py-3" style={{ minHeight }} />
        </div>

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
      </>
    )
  }
)
RichTextEditor.displayName = "RichTextEditor"

export { RichTextEditor }
