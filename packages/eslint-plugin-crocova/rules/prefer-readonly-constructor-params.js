"use strict"

/**
 * ESLint rule to enforce readonly on constructor parameter properties.
 *
 * This rule checks TypeScript parameter properties (e.g., `private foo: Bar`)
 * in class constructors and requires them to have the `readonly` modifier.
 *
 * GOOD:
 *   constructor(private readonly configService: ConfigService) {}
 *
 * BAD:
 *   constructor(private configService: ConfigService) {}
 */

module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require readonly modifier on constructor parameter properties",
      category: "Best Practices",
      recommended: true,
    },
    fixable: "code",
    messages: {
      missingReadonly:
        "Constructor parameter property '{{ name }}' should be readonly. Add the 'readonly' modifier.",
    },
    schema: [],
  },

  create(context) {
    return {
      // Check constructor method definitions
      MethodDefinition(node) {
        if (node.kind !== "constructor") return

        const params = node.value.params || []

        params.forEach((param) => {
          // TSParameterProperty = shorthand like `private foo: Bar`
          if (param.type !== "TSParameterProperty") return

          // Check if readonly is already present
          if (param.readonly) return

          // Get the parameter name for the error message
          const paramName = param.parameter?.name || param.parameter?.left?.name || "unknown"

          context.report({
            node: param,
            messageId: "missingReadonly",
            data: { name: paramName },
            fix(fixer) {
              // Insert 'readonly ' after accessibility modifier (private/public/protected)
              // Handle decorated parameters: @Inject() private foo -> @Inject() private readonly foo
              const sourceCode = context.getSourceCode()
              const paramText = sourceCode.getText(param)

              // Find the accessibility keyword position in the text
              // (may be after decorators)
              const accessibilityKeywords = ["private", "protected", "public"]
              for (const keyword of accessibilityKeywords) {
                // Use regex to find keyword as a whole word (not part of another word)
                const regex = new RegExp(`\\b${keyword}\\b`)
                const match = paramText.match(regex)

                if (match) {
                  const keywordIndex = match.index
                  const insertPos = param.range[0] + keywordIndex + keyword.length
                  return fixer.insertTextAfterRange([param.range[0], insertPos], " readonly")
                }
              }

              // No accessibility modifier, insert at start (after any decorators)
              // Find where decorators end by looking for the parameter identifier
              if (param.decorators && param.decorators.length > 0) {
                const lastDecorator = param.decorators[param.decorators.length - 1]
                return fixer.insertTextAfterRange(
                  [lastDecorator.range[0], lastDecorator.range[1]],
                  " readonly"
                )
              }

              return fixer.insertTextBefore(param, "readonly ")
            },
          })
        })
      },
    }
  },
}
