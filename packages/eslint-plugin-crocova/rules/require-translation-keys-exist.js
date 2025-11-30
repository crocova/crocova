"use strict"

const fs = require("fs")
const path = require("path")

// Cache translations per file path to avoid repeated file reads
const translationsCache = new Map()

function loadTranslations(webAppRoot) {
  if (translationsCache.has(webAppRoot)) {
    return translationsCache.get(webAppRoot)
  }

  try {
    const messagesPath = path.join(webAppRoot, "locales/en/messages.json")
    const content = fs.readFileSync(messagesPath, "utf8")
    const translations = JSON.parse(content)
    translationsCache.set(webAppRoot, translations)
    return translations
  } catch {
    translationsCache.set(webAppRoot, null)
    return null
  }
}

function keyExists(translations, key) {
  const keys = key.split(".")
  let value = translations

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = value[k]
    } else {
      return false
    }
  }

  return typeof value === "string"
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require translation keys to exist in translation files",
      category: "i18n",
      recommended: true,
    },
    messages: {
      missingKey:
        "Translation key '{{ key }}' does not exist in translation files. Add it to locales/en/messages.json",
    },
    schema: [],
  },
  create(context) {
    const filename = context.getFilename().replace(/\\/g, "/")

    // Only apply to web app tsx files
    if (!filename.includes("apps/web") || !filename.endsWith(".tsx")) {
      return {}
    }

    // Find web app root
    const webAppIndex = filename.indexOf("apps/web")
    if (webAppIndex === -1) {
      return {}
    }
    const webAppRoot = filename.substring(0, webAppIndex + 8)

    // Load translations
    const translations = loadTranslations(webAppRoot)
    if (!translations) {
      return {}
    }

    return {
      CallExpression(node) {
        // Match t("key") calls
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "t" &&
          node.arguments.length >= 1 &&
          node.arguments[0].type === "Literal" &&
          typeof node.arguments[0].value === "string"
        ) {
          const key = node.arguments[0].value

          if (!keyExists(translations, key)) {
            context.report({
              node: node.arguments[0],
              messageId: "missingKey",
              data: { key },
            })
          }
        }
      },
    }
  },
}
