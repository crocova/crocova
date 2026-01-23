"use strict"

const fs = require("fs")
const path = require("path")

// All supported locales
const LOCALES = ["en", "es", "pt-BR"]

// Help translation files and their namespace keys
const HELP_FILES = [
  { file: "common.json", key: "common" },
  { file: "introduction.json", key: "introduction" },
  { file: "scheduler.json", key: "scheduler" },
  { file: "getting-started.json", key: "gettingStarted" },
  { file: "templates.json", key: "templates" },
  { file: "pools.json", key: "pools" },
  { file: "availability.json", key: "availability" },
  { file: "booking.json", key: "booking" },
  { file: "reminders.json", key: "reminders" },
  { file: "troubleshooting.json", key: "troubleshooting" },
  { file: "jobs.json", key: "jobs" },
  { file: "journeys.json", key: "journeys" },
  { file: "admin.json", key: "admin" },
  { file: "analytics.json", key: "analytics" },
  { file: "search.json", key: "search" },
]

// Cache translations per file path to avoid repeated file reads
const translationsCache = new Map()

// Deep merge function to merge locale translations with English fallback
function deepMerge(base, override) {
  if (!override) return base
  if (!base) return override
  if (typeof base !== "object" || typeof override !== "object") return override
  if (Array.isArray(base) || Array.isArray(override)) return override

  const result = { ...base }
  for (const key of Object.keys(override)) {
    if (key in base && typeof base[key] === "object" && typeof override[key] === "object") {
      result[key] = deepMerge(base[key], override[key])
    } else {
      result[key] = override[key]
    }
  }
  return result
}

// Load English help translations first (used as fallback)
let englishHelpCache = null

function loadEnglishHelp(webAppRoot) {
  if (englishHelpCache) {
    return englishHelpCache
  }

  const help = {}
  const helpDir = path.join(webAppRoot, "locales/en/help")

  for (const { file, key } of HELP_FILES) {
    try {
      const filePath = path.join(helpDir, file)
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf8")
        help[key] = JSON.parse(content)
      }
    } catch {
      // File doesn't exist or can't be parsed, skip
    }
  }

  englishHelpCache = help
  return help
}

function loadHelpTranslations(webAppRoot, locale) {
  // Always start with English help as the base (fallback)
  const englishHelp = loadEnglishHelp(webAppRoot)

  // If loading English, just return the English help
  if (locale === "en") {
    return JSON.parse(JSON.stringify(englishHelp)) // Deep clone
  }

  // For other locales, deep merge with English as base
  const help = JSON.parse(JSON.stringify(englishHelp)) // Deep clone English
  const helpDir = path.join(webAppRoot, `locales/${locale}/help`)

  for (const { file, key } of HELP_FILES) {
    try {
      const filePath = path.join(helpDir, file)
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf8")
        const localeData = JSON.parse(content)
        // Deep merge: locale-specific values override English, but missing keys use English fallback
        help[key] = deepMerge(help[key], localeData)
      }
      // If file doesn't exist, keep the English version (already in help from clone)
    } catch {
      // File doesn't exist or can't be parsed, keep English fallback
    }
  }

  return help
}

function loadAllTranslations(webAppRoot) {
  if (translationsCache.has(webAppRoot)) {
    return translationsCache.get(webAppRoot)
  }

  const result = {}
  for (const locale of LOCALES) {
    try {
      const messagesPath = path.join(webAppRoot, `locales/${locale}/messages.json`)
      const content = fs.readFileSync(messagesPath, "utf8")
      const messages = JSON.parse(content)

      // Load and merge help translations under the "help" namespace
      const help = loadHelpTranslations(webAppRoot, locale)
      result[locale] = { ...messages, help }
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
