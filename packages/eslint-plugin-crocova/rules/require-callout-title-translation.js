"use strict"

/**
 * ESLint rule to detect hardcoded strings in Callout component title props
 * within help pages. Ensures all Callout titles use translation functions.
 *
 * @example
 * // BAD - flagged
 * <Callout variant="tip" title="Pro Tip">
 * <Callout variant="note" title="Note">
 *
 * // GOOD - passes
 * <Callout variant="tip" title={t("help.common.ui.tip")}>
 * <Callout variant="note" title={t("help.common.ui.note")}>
 */

// Common hardcoded Callout title patterns that should be translated
const CALLOUT_TITLE_PATTERNS = new Set([
  "tip",
  "pro tip",
  "note",
  "warning",
  "important",
  "example",
  "hint",
  "info",
  "caution",
  "danger",
])

function isHelpFile(filename) {
  const normalized = filename.replace(/\\/g, "/")
  return (
    (normalized.includes("/help/") && normalized.endsWith(".tsx")) ||
    (normalized.includes("/components/help/") && normalized.endsWith(".tsx"))
  )
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require Callout title props in help pages to use translation functions",
      category: "Internationalization",
      recommended: true,
    },
    messages: {
      hardcodedCalloutTitle:
        'Hardcoded Callout title "{{ title }}" found. Use a translation function: title={t("help.common.ui.{{ key }}")}',
    },
    schema: [],
  },
  create(context) {
    const filename = context.getFilename()

    // Only check help-related files
    if (!isHelpFile(filename)) {
      return {}
    }

    return {
      JSXOpeningElement(node) {
        // Check if this is a Callout component
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "Callout") {
          return
        }

        // Find the title attribute
        const titleAttr = node.attributes.find(
          (attr) =>
            attr.type === "JSXAttribute" &&
            attr.name.type === "JSXIdentifier" &&
            attr.name.name === "title"
        )

        if (!titleAttr || !titleAttr.value) {
          return
        }

        // Check if the title value is a string literal (hardcoded)
        if (titleAttr.value.type === "Literal" && typeof titleAttr.value.value === "string") {
          const titleValue = titleAttr.value.value.toLowerCase().trim()

          // Determine the suggested translation key
          let suggestedKey = titleValue
          if (titleValue === "pro tip") {
            suggestedKey = "tip"
          }

          // Only flag common callout titles that should be translated
          if (CALLOUT_TITLE_PATTERNS.has(titleValue)) {
            context.report({
              node: titleAttr.value,
              messageId: "hardcodedCalloutTitle",
              data: {
                title: titleAttr.value.value,
                key: suggestedKey,
              },
            })
          } else {
            // Flag any hardcoded string as potentially needing translation
            context.report({
              node: titleAttr.value,
              messageId: "hardcodedCalloutTitle",
              data: {
                title: titleAttr.value.value,
                key: titleValue.replace(/\s+/g, ""),
              },
            })
          }
        }
      },
    }
  },
}
