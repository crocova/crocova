"use strict"

// Attributes that are technical/non-translatable
const TECHNICAL_ATTRIBUTES = new Set([
  "className",
  "class",
  "id",
  "name",
  "type",
  "href",
  "src",
  "srcSet",
  "data-testid",
  "data-cy",
  "role",
  "htmlFor",
  "for",
  "key",
  "ref",
  "style",
  "tabIndex",
  "autoComplete",
  "autoFocus",
  "disabled",
  "required",
  "checked",
  "selected",
  "multiple",
  "readOnly",
  "maxLength",
  "minLength",
  "min",
  "max",
  "step",
  "pattern",
  "accept",
  "method",
  "action",
  "target",
  "rel",
  "download",
  "media",
  "sizes",
  "crossOrigin",
  "loading",
  "decoding",
  "fetchPriority",
  "referrerPolicy",
  "sandbox",
  "allow",
  "allowFullScreen",
  "width",
  "height",
  "cols",
  "rows",
  "size",
  "wrap",
  "spellCheck",
  "inputMode",
  "enterKeyHint",
  "dir",
  "lang",
  "translate",
  "hidden",
  "draggable",
  "contentEditable",
  "suppressContentEditableWarning",
  "suppressHydrationWarning",
  "itemProp",
  "itemScope",
  "itemType",
  "xmlns",
  "xmlnsXlink",
  "xmlBase",
  "xmlLang",
  "xmlSpace",
  "viewBox",
  "fill",
  "stroke",
  "strokeWidth",
  "strokeLinecap",
  "strokeLinejoin",
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "x1",
  "x2",
  "y1",
  "y2",
  "points",
  "transform",
  "opacity",
  "clipPath",
  "mask",
  "variant",
  "as",
  "asChild",
  "align",
  "justify",
  "spacing",
  "padding",
  "shadow",
  "level",
  "error",
  "fallback",
  // Component state/mode props
  "mode",
  "state",
  "status",
  "position",
  "side",
  "direction",
  "orientation",
  "intent",
  "severity",
  "color",
  "theme",
])

// Object property keys that typically contain user-visible text
// Note: "text" is excluded as it's ambiguous (could be CSS classes like "text-gray-500")
const USER_FACING_PROPERTY_KEYS = new Set([
  "label",
  "title",
  "message",
  "description",
  "placeholder",
  "content",
  "subtitle",
  "heading",
  "caption",
  "tooltip",
  "hint",
  "errorMessage",
  "successMessage",
  "warningMessage",
  "infoMessage",
  "helperText",
  "emptyText",
  "loadingText",
])

// Patterns that are not user-visible text
const ALLOWED_PATTERNS = [
  /^\s*$/, // Whitespace only
  /^[0-9.,\-+%$€£¥]+$/, // Numbers, currency
  /^[*#@&|<>=/\\]+$/, // Symbols
  /^[\s\n\r\t]+$/, // Just whitespace/newlines
  /^https?:\/\//, // URLs
  /^mailto:/, // Email links
  /^tel:/, // Phone links
  /^\//, // Paths starting with /
  /^#/, // Hash links
  /^\.\./, // Relative paths
  /^[a-z0-9_-]+$/i, // Single word identifiers (camelCase, snake_case, kebab-case)
]

// Common UI words that should ALWAYS be translated (blocklist)
// These are caught even though they match the single-word pattern above
const BLOCKED_SINGLE_WORDS = new Set([
  // Actions
  "save",
  "cancel",
  "delete",
  "edit",
  "create",
  "add",
  "remove",
  "update",
  "submit",
  "confirm",
  "close",
  "open",
  "send",
  "reply",
  "forward",
  "retry",
  "undo",
  "redo",
  // Status
  "loading",
  "saving",
  "deleting",
  "processing",
  "pending",
  "error",
  "success",
  "failed",
  "complete",
  "completed",
  // Navigation
  "back",
  "next",
  "previous",
  "home",
  "settings",
  "menu",
  "logout",
  "login",
  "signin",
  "signout",
  "signup",
  // Common labels
  "star",
  "starred",
  "more",
  "less",
  "search",
  "filter",
  "sort",
  "view",
  "show",
  "hide",
  "yes",
  "no",
  "ok",
  "okay",
  "done",
  "apply",
  "reset",
  "clear",
  "refresh",
  "reload",
  // Entities
  "user",
  "users",
  "name",
  "email",
  "password",
  "organization",
  "team",
  "teams",
  "member",
  "members",
  "admin",
  "owner",
  // Common UI text
  "welcome",
  "hello",
  "hi",
  "thanks",
  "sorry",
  "required",
  "optional",
  "active",
  "inactive",
  "enabled",
  "disabled",
  "selected",
  "unselected",
  "draft",
  "published",
  "archived",
])

function isComponentFile(filename) {
  const normalized = filename.replace(/\\/g, "/")
  const isReact = normalized.endsWith(".tsx") || normalized.endsWith(".jsx")

  // Check for component directories (atomic design pattern)
  const isAtomicComponent =
    normalized.includes("/atoms/") ||
    normalized.includes("/molecules/") ||
    normalized.includes("/organisms/") ||
    normalized.includes("/templates/")

  // Check for page/route files (Next.js App Router and Pages Router)
  const isPageFile = normalized.includes("/app/") || normalized.includes("/pages/")

  return isReact && (isAtomicComponent || isPageFile)
}

function isAllowedText(text) {
  if (!text || typeof text !== "string") return true
  const trimmed = text.trim()
  if (!trimmed) return true
  if (trimmed.length === 1) return true // Single characters allowed

  // Check blocklist BEFORE allowed patterns - these words should always be translated
  if (BLOCKED_SINGLE_WORDS.has(trimmed.toLowerCase())) {
    return false
  }

  return ALLOWED_PATTERNS.some((pattern) => pattern.test(trimmed))
}

function getAttributeName(attr) {
  if (attr.name.type === "JSXIdentifier") return attr.name.name
  if (attr.name.type === "JSXNamespacedName") {
    return `${attr.name.namespace.name}:${attr.name.name.name}`
  }
  return null
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow hardcoded text in components - use i18n translations",
      recommended: true,
    },
    messages: {
      hardcodedJsxText: 'Hardcoded text "{{ text }}" found. Use useTranslations() hook: t("key")',
      hardcodedAttribute:
        'Hardcoded text in {{ attr }} attribute. Use useTranslations() hook: t("key")',
      hardcodedProperty:
        'Hardcoded text in "{{ key }}" property. Use useTranslations() hook: t("key")',
    },
    schema: [],
  },
  create(context) {
    const filename = context.getFilename()
    if (!isComponentFile(filename)) return {}

    return {
      // Detect text directly in JSX: <div>Hello World</div>
      JSXText(node) {
        const text = node.value
        if (!isAllowedText(text)) {
          context.report({
            node,
            messageId: "hardcodedJsxText",
            data: { text: text.trim().substring(0, 30) + (text.trim().length > 30 ? "..." : "") },
          })
        }
      },

      // Detect string literals in JSX attributes
      JSXAttribute(node) {
        const attrName = getAttributeName(node)
        if (!attrName) return

        // Skip technical attributes
        if (TECHNICAL_ATTRIBUTES.has(attrName)) return
        if (attrName.startsWith("data-")) return
        if (attrName.startsWith("on")) return // Event handlers
        // NOTE: aria-* attributes ARE checked - they need translation for accessibility

        // Check string literal values
        if (node.value && node.value.type === "Literal" && typeof node.value.value === "string") {
          const text = node.value.value
          if (!isAllowedText(text)) {
            context.report({
              node: node.value,
              messageId: "hardcodedAttribute",
              data: { attr: attrName },
            })
          }
        }
      },

      // Detect string literals in JSX expressions: <div>{"Hello"}</div>
      JSXExpressionContainer(node) {
        // Skip if parent is an attribute (handled by JSXAttribute)
        if (node.parent.type === "JSXAttribute") return

        if (node.expression.type === "Literal" && typeof node.expression.value === "string") {
          const text = node.expression.value
          if (!isAllowedText(text)) {
            context.report({
              node: node.expression,
              messageId: "hardcodedJsxText",
              data: { text: text.substring(0, 30) + (text.length > 30 ? "..." : "") },
            })
          }
        }
      },

      // Detect string literals in object properties: { label: "Hello" }
      Property(node) {
        // Get the property key name
        const keyName = node.key.type === "Identifier" ? node.key.name : null
        if (!keyName) return

        // Only check user-facing property keys
        if (!USER_FACING_PROPERTY_KEYS.has(keyName)) return

        // Check if value is a string literal
        if (node.value.type === "Literal" && typeof node.value.value === "string") {
          const text = node.value.value
          if (!isAllowedText(text)) {
            context.report({
              node: node.value,
              messageId: "hardcodedProperty",
              data: { key: keyName },
            })
          }
        }
      },
    }
  },
}
