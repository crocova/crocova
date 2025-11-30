"use strict"

/**
 * ESLint rule to prevent direct repository usage in controller files.
 * Controllers must use the service layer, not repositories directly.
 *
 * BLOCKED:
 * - Any import from paths containing /repositories/
 * - Constructor injection of types ending with "Repository"
 * - Direct usage: this.*Repository.*
 */

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow direct repository usage in controller files - use services instead",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      repositoryImport: "Repository import is not allowed in controllers. Inject services instead.",
      repositoryInjection:
        "Repository injection '{{ name }}' is not allowed in controllers. Inject services instead.",
      directRepositoryUsage:
        "Direct repository usage (this.{{ name }}.*) is not allowed in controllers. Use service methods.",
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to controller files in /controllers/ directories
    if (!filename.includes("/controllers/") || !filename.endsWith(".controller.ts")) {
      return {}
    }

    return {
      // Check import declarations for repository imports
      ImportDeclaration(node) {
        const source = node.source.value

        // Block imports from /repositories/ paths
        if (source.includes("/repositories/") || source.includes("/repositories")) {
          context.report({
            node,
            messageId: "repositoryImport",
          })
        }
      },

      // Check constructor for Repository injection
      MethodDefinition(node) {
        if (node.kind !== "constructor") return

        const params = node.value.params || []
        params.forEach((param) => {
          // Handle TSParameterProperty (e.g., private usersRepository: UsersRepository)
          const typeAnnotation =
            param.parameter?.typeAnnotation?.typeAnnotation || param.typeAnnotation?.typeAnnotation

          const typeName = typeAnnotation?.typeName?.name
          if (typeName && typeName.endsWith("Repository")) {
            context.report({
              node: param,
              messageId: "repositoryInjection",
              data: { name: typeName },
            })
          }
        })
      },

      // Check for this.*Repository.* usage
      MemberExpression(node) {
        // Detect this.someRepository.method pattern
        if (
          node.object.type === "MemberExpression" &&
          node.object.object.type === "ThisExpression" &&
          node.object.property.type === "Identifier"
        ) {
          const propertyName = node.object.property.name
          // Check if the property name ends with "Repository" (case-insensitive check for common patterns)
          if (propertyName.endsWith("Repository") || propertyName.endsWith("repository")) {
            context.report({
              node,
              messageId: "directRepositoryUsage",
              data: { name: propertyName },
            })
          }
        }
      },
    }
  },
}
