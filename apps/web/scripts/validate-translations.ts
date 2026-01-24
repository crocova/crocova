#!/usr/bin/env bun
/**
 * Translation Coverage Validation Script
 *
 * This script validates translation coverage for help pages across locales:
 * - Compares English help files with Spanish/Portuguese translations
 * - Reports missing files and missing keys
 * - Verifies i18n.tsx imports all existing files
 * - Outputs coverage percentage
 * - Returns exit code 1 if issues are found (for CI)
 *
 * Usage:
 *   bun run scripts/validate-translations.ts
 *   bun run validate:translations
 */
import { existsSync } from "fs"
import { readdir, readFile } from "fs/promises"
import { basename, dirname, join } from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const LOCALES_PATH = join(__dirname, "../locales")
const I18N_PATH = join(__dirname, "../lib/i18n.tsx")

type LocaleKey = "en" | "es" | "pt-BR"
const SOURCE_LOCALE: LocaleKey = "en"
const TARGET_LOCALES: LocaleKey[] = ["es", "pt-BR"]

interface ValidationResult {
  missingFiles: { locale: string; file: string }[]
  missingKeys: { locale: string; file: string; keys: string[] }[]
  importIssues: { locale: string; file: string; issue: string }[]
  coverage: Record<string, number>
}

/**
 * Recursively get all keys from a nested object
 */
function getNestedKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = []

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key

    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...getNestedKeys(value as Record<string, unknown>, fullKey))
    } else {
      keys.push(fullKey)
    }
  }

  return keys
}

/**
 * Get all help JSON files for a locale
 */
async function getHelpFiles(locale: LocaleKey): Promise<string[]> {
  const helpDir = join(LOCALES_PATH, locale, "help")

  if (!existsSync(helpDir)) {
    return []
  }

  const files = await readdir(helpDir)
  return files.filter((f) => f.endsWith(".json"))
}

/**
 * Read and parse a JSON file
 */
async function readJsonFile(filePath: string): Promise<Record<string, unknown> | null> {
  if (!existsSync(filePath)) {
    return null
  }

  try {
    const content = await readFile(filePath, "utf-8")
    return JSON.parse(content)
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error)
    return null
  }
}

/**
 * Check if i18n.tsx imports all existing files
 */
async function checkI18nImports(): Promise<{ locale: string; file: string; issue: string }[]> {
  const issues: { locale: string; file: string; issue: string }[] = []

  const i18nContent = await readFile(I18N_PATH, "utf-8")

  for (const locale of TARGET_LOCALES) {
    const files = await getHelpFiles(locale)

    for (const file of files) {
      const filename = basename(file, ".json")
      const localePrefix = locale === "pt-BR" ? "ptBR" : locale

      // Expected import pattern: import esHelpReminders from "@/locales/es/help/reminders.json"
      const importPattern = new RegExp(
        `import\\s+${localePrefix}Help\\w+\\s+from\\s+["']@/locales/${locale}/help/${filename}\\.json["']`,
        "i"
      )

      if (!importPattern.test(i18nContent)) {
        issues.push({
          locale,
          file,
          issue: `File exists but not imported in i18n.tsx`,
        })
      }
    }
  }

  return issues
}

interface FileComparisonResult {
  isMissing: boolean
  missingKeys: string[]
  translatedCount: number
  totalCount: number
}

/**
 * Compare a single source file with its target translation
 */
async function compareTranslationFile(
  locale: LocaleKey,
  file: string,
  targetFiles: string[]
): Promise<FileComparisonResult> {
  const sourcePath = join(LOCALES_PATH, SOURCE_LOCALE, "help", file)
  const targetPath = join(LOCALES_PATH, locale, "help", file)

  const sourceContent = await readJsonFile(sourcePath)
  if (!sourceContent) {
    return { isMissing: false, missingKeys: [], translatedCount: 0, totalCount: 0 }
  }

  const sourceKeys = getNestedKeys(sourceContent)

  if (!targetFiles.includes(file)) {
    return { isMissing: true, missingKeys: [], translatedCount: 0, totalCount: sourceKeys.length }
  }

  const targetContent = await readJsonFile(targetPath)
  if (!targetContent) {
    return { isMissing: true, missingKeys: [], translatedCount: 0, totalCount: sourceKeys.length }
  }

  const targetKeys = getNestedKeys(targetContent)
  const missingKeys = sourceKeys.filter((key) => !targetKeys.includes(key))
  const translatedCount = sourceKeys.length - missingKeys.length

  return { isMissing: false, missingKeys, translatedCount, totalCount: sourceKeys.length }
}

/**
 * Validate translations for a single locale
 */
async function validateLocaleTranslations(
  locale: LocaleKey,
  sourceFiles: string[],
  result: ValidationResult
): Promise<void> {
  const targetFiles = await getHelpFiles(locale)
  let totalKeys = 0
  let translatedKeys = 0

  for (const file of sourceFiles) {
    const comparison = await compareTranslationFile(locale, file, targetFiles)

    totalKeys += comparison.totalCount

    if (comparison.isMissing) {
      result.missingFiles.push({ locale, file })
    } else if (comparison.missingKeys.length > 0) {
      result.missingKeys.push({ locale, file, keys: comparison.missingKeys })
    }

    translatedKeys += comparison.translatedCount
  }

  result.coverage[locale] = totalKeys > 0 ? Math.round((translatedKeys / totalKeys) * 100) : 0
}

/**
 * Compare translation files between source and target locales
 */
async function validateTranslations(): Promise<ValidationResult> {
  const result: ValidationResult = {
    missingFiles: [],
    missingKeys: [],
    importIssues: [],
    coverage: {},
  }

  const sourceFiles = await getHelpFiles(SOURCE_LOCALE)

  for (const locale of TARGET_LOCALES) {
    await validateLocaleTranslations(locale, sourceFiles, result)
  }

  result.importIssues = await checkI18nImports()

  return result
}

/**
 * Check if validation result has any issues
 */
function hasValidationIssues(result: ValidationResult): boolean {
  return (
    result.missingFiles.length > 0 ||
    result.missingKeys.length > 0 ||
    result.importIssues.length > 0
  )
}

/**
 * Print coverage summary with progress bars
 */
function printCoverageSummary(coverage: Record<string, number>): void {
  console.log("COVERAGE SUMMARY:")
  console.log("-".repeat(40))
  for (const [locale, percent] of Object.entries(coverage)) {
    const filled = Math.floor(percent / 5)
    const bar = "█".repeat(filled) + "░".repeat(20 - filled)
    console.log(`  ${locale.padEnd(8)} ${bar} ${percent}%`)
  }
  console.log()
}

/**
 * Print missing files section
 */
function printMissingFiles(files: { locale: string; file: string }[]): void {
  if (files.length === 0) return

  console.log("MISSING FILES:")
  console.log("-".repeat(40))
  for (const { locale, file } of files) {
    console.log(`  ❌ ${locale}/help/${file}`)
  }
  console.log()
}

/**
 * Print missing keys section
 */
function printMissingKeys(keys: { locale: string; file: string; keys: string[] }[]): void {
  if (keys.length === 0) return

  console.log("MISSING TRANSLATION KEYS:")
  console.log("-".repeat(40))
  for (const { locale, file, keys: missingKeys } of keys) {
    console.log(`  ${locale}/help/${file}:`)
    for (const key of missingKeys.slice(0, 5)) {
      console.log(`    - ${key}`)
    }
    if (missingKeys.length > 5) {
      console.log(`    ... and ${missingKeys.length - 5} more`)
    }
  }
  console.log()
}

/**
 * Print import issues section
 */
function printImportIssues(issues: { locale: string; file: string; issue: string }[]): void {
  if (issues.length === 0) return

  console.log("I18N IMPORT ISSUES:")
  console.log("-".repeat(40))
  for (const { locale, file, issue } of issues) {
    console.log(`  ⚠️  ${locale}/help/${file}: ${issue}`)
  }
  console.log()
}

/**
 * Format and print the validation report
 */
function printReport(result: ValidationResult): void {
  console.log("\n" + "=".repeat(60))
  console.log("TRANSLATION COVERAGE VALIDATION REPORT")
  console.log("=".repeat(60) + "\n")

  printCoverageSummary(result.coverage)
  printMissingFiles(result.missingFiles)
  printMissingKeys(result.missingKeys)
  printImportIssues(result.importIssues)

  console.log("=".repeat(60))
  if (hasValidationIssues(result)) {
    console.log("❌ VALIDATION FAILED - Issues found above")
  } else {
    console.log("✅ VALIDATION PASSED - All translations are in sync")
  }
  console.log("=".repeat(60) + "\n")
}

// Main execution
async function main() {
  console.log("Validating translation coverage...")

  const result = await validateTranslations()
  printReport(result)

  // Exit with error code if issues found (for CI)
  if (hasValidationIssues(result)) {
    process.exit(1)
  }
}

main().catch((error) => {
  console.error("Validation failed with error:", error)
  process.exit(1)
})
