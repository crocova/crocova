"use strict"

/**
 * ESLint rule to prevent using role="button" on non-button elements.
 * Native <button> elements should be used instead for accessibility.
 *
 * BAD:  <div role="button" onClick={...}>Click me</div>
 * GOOD: <button type="button" onClick={...}>Click me</button>
 */

// Elements that are natively buttons (don't need role="button")
const NATIVE_BUTTON_ELEMENTS = new Set(["button", "input"])

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: 'Disallow role="button" on non-button elements. Use native <button> instead.',
      category: "Accessibility",
      recommended: true,
    },
    fixable: null,
    messages: {
      noRoleButtonOnNonButton:
        'Avoid using role="button" on <{{ element }}>. Use a native <button> element instead for better accessibility.',
    },
    schema: [],
  },

  create(context) {
    return {
      JSXOpeningElement(node) {
        // Get element name
        if (node.name.type !== "JSXIdentifier") return
        const elementName = node.name.name

        // Skip if it's already a button or input
        if (NATIVE_BUTTON_ELEMENTS.has(elementName)) return

        // Skip React components (PascalCase)
        if (elementName[0] !== elementName[0].toLowerCase()) return

        // Check for role="button" attribute
        const roleAttr = node.attributes.find(
          (attr) =>
            attr.type === "JSXAttribute" &&
            attr.name?.name === "role" &&
            attr.value?.type === "Literal" &&
            attr.value.value === "button"
        )

        if (roleAttr) {
          context.report({
            node: roleAttr,
            messageId: "noRoleButtonOnNonButton",
            data: { element: elementName },
          })
        }
      },
    }
  },
}
