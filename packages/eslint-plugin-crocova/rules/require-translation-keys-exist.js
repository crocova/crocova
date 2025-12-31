"use strict"

const fs = require("fs")
const path = require("path")

// All supported locales
const LOCALES = ["en", "es", "pt-BR"]

// Cache translations per file path to avoid repeated file reads
const translationsCache = new Map()

function loadAllTranslations(webAppRoot) {
  if (translationsCache.has(webAppRoot)) {
    return translationsCache.get(webAppRoot)
  }

  const result = {}
  for (const locale of LOCALES) {
    try {
      const messagesPath = path.join(webAppRoot, `locales/${locale}/messages.json`)
      const content = fs.readFileSync(messagesPath, "utf8")
      result[locale] = JSON.parse(content)
    } catch {
      result[locale] = null
    }
  }

  translationsCache.set(webAppRoot, result)
  return result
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
      description: "Require translation keys to exist in all translation files",
      category: "i18n",
      recommended: true,
    },
    messages: {
      missingKey:
        "Translation key '{{ key }}' is missing in locales: {{ locales }}. Add it to the respective messages.json files.",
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

    // Load all translations
    const allTranslations = loadAllTranslations(webAppRoot)

    // Check if at least one locale loaded
    const hasAnyTranslations = LOCALES.some((locale) => allTranslations[locale] !== null)
    if (!hasAnyTranslations) {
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

          // Check which locales are missing this key
          const missingLocales = []
          for (const locale of LOCALES) {
            if (allTranslations[locale] && !keyExists(allTranslations[locale], key)) {
              missingLocales.push(locale)
            }
          }

          if (missingLocales.length > 0) {
            context.report({
              node: node.arguments[0],
              messageId: "missingKey",
              data: { key, locales: missingLocales.join(", ") },
            })
          }
        }
      },
    }
  },
}
