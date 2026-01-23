"use strict"

/**
 * ESLint rule to ensure validate() covers all fields checked by isFormComplete
 * and defined in FormErrors interface.
 *
 * This prevents issues where:
 * - Submit button is disabled (due to isFormComplete) but no error message shown
 * - FormErrors interface has fields that are never set
 *
 * BAD:
 *   const isFormComplete = useMemo(() => {
 *     if (!formState.departmentId) return false  // checks departmentId
 *     return true
 *   }, [formState])
 *
 *   const validate = useCallback(() => {
 *     const newErrors = {}
 *     // Missing: departmentId validation!
 *     setErrors(newErrors)
 *     return Object.keys(newErrors).length === 0
 *   }, [formState, t])
 *
 * GOOD:
 *   const validate = useCallback(() => {
 *     const newErrors = {}
 *     if (!formState.departmentId) {
 *       newErrors.departmentId = t("validation.departmentRequired")
 *     }
 *     setErrors(newErrors)
 *     return Object.keys(newErrors).length === 0
 *   }, [formState, t])
 */

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Ensure validate() function validates all fields checked in isFormComplete and defined in FormErrors interface",
      category: "Best Practices",
      recommended: true,
    },
    fixable: null,
    messages: {
      missingValidationForComplete:
        "Field '{{field}}' is checked in isFormComplete but not validated in validate(). Add validation with an error message.",
      missingValidationForErrors:
        "Field '{{field}}' is defined in FormErrors but never set in validate(). Either add validation or remove from FormErrors.",
    },
    schema: [],
  },

  create(context) {
    // Track fields from different sources
    let isFormCompleteFields = new Set()
    let validateFields = new Set()
    let formErrorsFields = new Set()

    // Track node locations for reporting
    let validateNode = null
    let formErrorsNode = null

    return {
      // Track FormErrors interface fields
      TSInterfaceDeclaration(node) {
        if (node.id.name === "FormErrors") {
          formErrorsNode = node
          node.body.body.forEach((prop) => {
            if (prop.type === "TSPropertySignature" && prop.key?.name) {
              formErrorsFields.add(prop.key.name)
            }
          })
        }
      },

      // Track variable declarations for isFormComplete and validate
      VariableDeclarator(node) {
        const sourceCode = context.sourceCode || context.getSourceCode()

        // Check for isFormComplete = useMemo(...)
        if (
          node.id?.name === "isFormComplete" &&
          node.init?.type === "CallExpression" &&
          node.init.callee?.name === "useMemo"
        ) {
          const text = sourceCode.getText(node.init)
          // Extract formState.fieldName patterns
          const matches = text.matchAll(/formState\.(\w+)/g)
          for (const match of matches) {
            isFormCompleteFields.add(match[1])
          }
        }

        // Check for validate = useCallback(...)
        if (
          node.id?.name === "validate" &&
          node.init?.type === "CallExpression" &&
          node.init.callee?.name === "useCallback"
        ) {
          validateNode = node
          const text = sourceCode.getText(node.init)
          // Extract newErrors.fieldName = patterns (common convention)
          const matches = text.matchAll(/(?:newErrors|errors)\.(\w+)\s*=/g)
          for (const match of matches) {
            validateFields.add(match[1])
          }
        }
      },

      // Report at end of file
      "Program:exit"() {
        // Skip if no validate function found
        if (!validateNode) return

        // Skip 'general' field - it's conventionally used for API/general errors
        const skipFields = new Set(["general"])

        // Check 1: isFormComplete fields must be in validate
        for (const field of isFormCompleteFields) {
          if (!skipFields.has(field) && !validateFields.has(field)) {
            context.report({
              node: validateNode,
              messageId: "missingValidationForComplete",
              data: { field },
            })
          }
        }

        // Check 2: FormErrors fields must be in validate
        for (const field of formErrorsFields) {
          if (!skipFields.has(field) && !validateFields.has(field)) {
            context.report({
              node: formErrorsNode || validateNode,
              messageId: "missingValidationForErrors",
              data: { field },
            })
          }
        }
      },
    }
  },
}
