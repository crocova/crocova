"use client"

import * as React from "react"

import { InputRule, mergeAttributes, Node as TiptapNode } from "@tiptap/core"
import Link from "@tiptap/extension-link"
import Placeholder from "@tiptap/extension-placeholder"
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  type Editor,
} from "@tiptap/react"
import type { NodeViewProps } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

// ============================================================================
// Types
// ============================================================================

export interface VariableDefinition {
  key: string
  label: string
  category: string
  example?: string
}

export interface SimpleRichTextEditorProps {
  readonly value: string
  readonly onChange: (html: string) => void
  readonly variables?: VariableDefinition[]
  readonly placeholder?: string
  readonly error?: boolean
  readonly disabled?: boolean
  readonly className?: string
  readonly minHeight?: string
}

export interface SimpleRichTextEditorRef {
  editor: Editor | null
}

// ============================================================================
// Pre-process HTML to convert {{variableName}} patterns to span elements
// ============================================================================

function preprocessVariables(html: string): string {
  if (!html) return html

  return html.replace(/\{\{(\w+)\}\}/g, (match, varName, offset, fullString) => {
    // Check if this variable is inside an HTML attribute value
    const beforeMatch = fullString.substring(Math.max(0, offset - 50), offset)
    const lastQuoteIndex = beforeMatch.lastIndexOf('="')
    const lastTagClose = beforeMatch.lastIndexOf(">")

    if (lastQuoteIndex !== -1 && lastQuoteIndex > lastTagClose) {
      return match
    }

    return `<span data-variable="${varName}">{{${varName}}}</span>`
  })
}

// ============================================================================
// Variable Node View - Interactive chip with delete button
// ============================================================================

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
// Variable Mention Extension
// ============================================================================

const VariableMention = TiptapNode.create({
  name: "variableMention",
  group: "inline",
  inline: true,
  atom: true,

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
// Toolbar Divider
// ============================================================================

function ToolbarDivider() {
  return <div className="mx-1 h-5 w-px bg-gray-200" />
}

// ============================================================================
// Icons
// ============================================================================

function BoldIcon() {
  return (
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
  )
}

function ItalicIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <line x1="19" y1="4" x2="10" y2="4" />
      <line x1="14" y1="20" x2="5" y2="20" />
      <line x1="15" y1="4" x2="9" y2="20" />
    </svg>
  )
}

function BulletListIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <line x1="9" y1="6" x2="20" y2="6" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <line x1="9" y1="18" x2="20" y2="18" />
      <circle cx="5" cy="6" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="5" cy="18" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

function NumberedListIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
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
  )
}

function LinkIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
      <path d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  )
}

// ============================================================================
// Editor Toolbar Component
// ============================================================================

interface EditorToolbarProps {
  readonly editor: Editor | null
  readonly showVariableHint?: boolean
}

function EditorToolbar({ editor, showVariableHint }: EditorToolbarProps) {
  const t = useTranslations()

  if (!editor) return null

  const handleLink = () => {
    const previousUrl = editor.getAttributes("link").href
    const url = window.prompt(t("editor.enterUrl"), previousUrl)
    if (url === null) return
    if (url === "") {
      editor.chain().focus().unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }

  return (
    <div className="sticky top-0 z-10 flex items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
      {/* Bold */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title={t("editor.bold")}
      >
        <BoldIcon />
      </ToolbarButton>

      {/* Italic */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title={t("editor.italic")}
      >
        <ItalicIcon />
      </ToolbarButton>

      <ToolbarDivider />

      {/* Bullet List */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title={t("editor.bulletList")}
      >
        <BulletListIcon />
      </ToolbarButton>

      {/* Numbered List */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title={t("editor.numberedList")}
      >
        <NumberedListIcon />
      </ToolbarButton>

      <ToolbarDivider />

      {/* Link */}
      <ToolbarButton
        onClick={handleLink}
        active={editor.isActive("link")}
        title={t("editor.addLink")}
      >
        <LinkIcon />
      </ToolbarButton>

      {/* Variable hint */}
      {showVariableHint && (
        <>
          <div className="flex-1" />
          <span className="text-xs text-gray-400">{t("editor.variableHint")}</span>
        </>
      )}
    </div>
  )
}

// ============================================================================
// Main Simple Rich Text Editor Component
// ============================================================================

const SimpleRichTextEditor = React.forwardRef<SimpleRichTextEditorRef, SimpleRichTextEditorProps>(
  (
    {
      value,
      onChange,
      variables,
      placeholder = "Start writing...",
      error,
      disabled,
      className,
      minHeight = "200px",
    },
    ref
  ) => {
    const isInternalChange = React.useRef(false)

    // Ref for the editor wrapper (for relative positioning of autocomplete)
    const editorWrapperRef = React.useRef<HTMLDivElement>(null)

    // Helper to calculate suggestion position relative to editor wrapper
    function calculateSuggestionPosition(
      coords: { top: number; bottom: number; left: number },
      wrapperRect: DOMRect
    ): { top: number; left: number; direction: "above" | "below" } {
      const cursorTop = coords.top - wrapperRect.top
      const cursorBottom = coords.bottom - wrapperRect.top
      const spaceBelow = wrapperRect.height - cursorBottom
      const dropdownHeight = 240 // max-h-60 = 15rem = 240px
      const showAbove = spaceBelow < dropdownHeight && cursorTop > dropdownHeight

      return {
        top: showAbove ? cursorTop - 4 : cursorBottom + 4,
        left: coords.left - wrapperRect.left,
        direction: showAbove ? "above" : "below",
      }
    }

    // Autocomplete state
    const [showSuggestions, setShowSuggestions] = React.useState(false)
    const [suggestionQuery, setSuggestionQuery] = React.useState("")
    const [selectedIndex, setSelectedIndex] = React.useState(0)
    const [suggestionPosition, setSuggestionPosition] = React.useState({
      top: 0,
      left: 0,
      direction: "below" as "above" | "below",
    })

    // Filter variables for autocomplete
    const filteredVariables = React.useMemo(() => {
      if (!showSuggestions || !variables) return []
      return variables
        .filter(
          (v) =>
            v.key.toLowerCase().includes(suggestionQuery.toLowerCase()) ||
            v.label.toLowerCase().includes(suggestionQuery.toLowerCase())
        )
        .slice(0, 8)
    }, [showSuggestions, suggestionQuery, variables])

    React.useEffect(() => {
      setSelectedIndex(0)
    }, [filteredVariables.length])

    // Refs for accessing current state in event handlers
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
          heading: false,
          strike: false,
          code: false,
          codeBlock: false,
          blockquote: false,
          horizontalRule: false,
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
        ...(variables ? [VariableMention] : []),
        Placeholder.configure({
          placeholder,
        }),
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: "text-purple-600 underline hover:text-purple-800",
          },
        }),
      ],
      content: preprocessVariables(value),
      editable: !disabled,
      immediatelyRender: false,
      onUpdate: ({ editor }) => {
        isInternalChange.current = true
        onChange(editor.getHTML())

        if (!variables) return

        const { from } = editor.state.selection
        const textBefore = editor.state.doc.textBetween(Math.max(0, from - 50), from, "\n")
        const match = textBefore.match(/\{\{(\w*)$/)

        if (!match) {
          setShowSuggestions(false)
          return
        }

        setShowSuggestions(true)
        setSuggestionQuery(match[1] || "")

        const coords = editor.view.coordsAtPos(from)
        const wrapperRect = editorWrapperRef.current?.getBoundingClientRect()
        if (wrapperRect) {
          setSuggestionPosition(calculateSuggestionPosition(coords, wrapperRect))
        }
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
            "[&_p]:my-1 [&_p]:leading-normal",
            "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2",
            "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2",
            "[&_li]:my-1 [&_li]:pl-1",
            "[&_a]:text-purple-600 [&_a]:underline hover:[&_a]:text-purple-800"
          ),
        },
      },
    })

    // Update editor content when value prop changes externally
    React.useEffect(() => {
      if (isInternalChange.current) {
        isInternalChange.current = false
        return
      }

      if (editor) {
        // Defer to microtask to avoid flushSync during React lifecycle
        queueMicrotask(() => {
          const processedValue = preprocessVariables(value)
          editor.commands.setContent(processedValue)
        })
      }
    }, [value, editor])

    // Expose editor instance through ref
    React.useImperativeHandle(ref, () => ({
      editor,
    }))

    // Drag-over state
    const [isDragOver, setIsDragOver] = React.useState(false)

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

          const variableMatch = text.match(/^\{\{(\w+)\}\}$/)
          if (variableMatch) {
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
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setIsDragOver(false)
      }
    }, [])

    // Handle selecting a variable from autocomplete
    const selectVariable = React.useCallback(
      (variable: VariableDefinition) => {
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

    function getBorderClassName() {
      if (error) {
        return "border-red-600 focus-within:ring-red-600"
      }
      if (isDragOver) {
        return "border-dashed border-purple-500 focus-within:ring-purple-600"
      }
      return "border-gray-300 focus-within:border-purple-600 focus-within:ring-purple-600"
    }

    return (
      <div
        ref={editorWrapperRef}
        className={cn(
          "relative", // Required for absolute positioning of autocomplete popup
          "font-secondary w-full rounded-sm border bg-white transition-colors",
          "focus-within:ring-2 focus-within:ring-offset-0",
          "cursor-text resize-y overflow-x-hidden overflow-y-auto",
          getBorderClassName(),
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
        style={{ minHeight }}
        onClick={() => editor?.commands.focus()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
      >
        <EditorToolbar editor={editor} showVariableHint={!!variables} />
        <EditorContent
          editor={editor}
          className="px-4 py-3 text-sm [&_.ProseMirror]:[overflow-wrap:anywhere] [&_.ProseMirror]:break-words"
        />

        {/* Variable Autocomplete Popup - positioned absolutely within the editor */}
        {showSuggestions && filteredVariables.length > 0 && (
          <div
            className="absolute z-50 max-h-60 overflow-y-auto rounded-sm border border-gray-200 bg-white py-1 shadow-lg"
            style={{
              top: suggestionPosition.direction === "above" ? undefined : suggestionPosition.top,
              bottom:
                suggestionPosition.direction === "above"
                  ? `calc(100% - ${suggestionPosition.top}px)`
                  : undefined,
              left: suggestionPosition.left,
            }}
          >
            {filteredVariables.map((variable, index) => (
              <button
                key={variable.key}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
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
                  {`{{${variable.key}}}`}
                </span>
                <span className="text-xs text-gray-500">{variable.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }
)
SimpleRichTextEditor.displayName = "SimpleRichTextEditor"

export { SimpleRichTextEditor }
