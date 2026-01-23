import * as fs from "fs"
import * as path from "path"

import { expect, test as setup } from "@playwright/test"

const AUTH_FILE = "playwright/.auth/user.json"

/**
 * Authentication Setup for E2E Tests
 *
 * Supports three authentication modes:
 *
 * 1. AUTO (default): Uses TEST_USER_EMAIL and TEST_USER_PASSWORD env vars
 *    to automatically login via Google OAuth
 *
 * 2. MANUAL: Set AUTH_MANUAL=true to pause for manual login
 *
 * 3. REUSE: If valid auth state exists, skips login entirely
 *
 * Environment Variables:
 * - TEST_USER_EMAIL: Google account email for automatic login
 * - TEST_USER_PASSWORD: Google account password
 * - AUTH_MANUAL=true: Pause and wait for manual login
 * - AUTH_SKIP=true: Skip auth entirely (for public pages only)
 */

setup("authenticate", async ({ page }) => {
  const testEmail = process.env.TEST_USER_EMAIL
  const testPassword = process.env.TEST_USER_PASSWORD

  // Check if we should skip auth entirely (for public pages)
  if (process.env.AUTH_SKIP === "true") {
    console.log("🔓 Skipping authentication (AUTH_SKIP=true)")
    await ensureAuthDir()
    await page.context().storageState({ path: AUTH_FILE })
    return
  }

  // Check if valid auth file already exists
  if (fs.existsSync(AUTH_FILE)) {
    try {
      const authData = JSON.parse(fs.readFileSync(AUTH_FILE, "utf-8"))
      const hasTokens = authData.origins?.some(
        (origin: { localStorage?: { name: string; value: string }[] }) =>
          origin.localStorage?.some(
            (item) =>
              item.name === "accessToken" && item.value && item.value !== "test-access-token"
          )
      )

      if (hasTokens) {
        console.log("✅ Using existing auth state from", AUTH_FILE)
        return
      }
    } catch {
      // Invalid auth file, continue with login
    }
  }

  // Navigate to sign-in page
  await page.goto("/en/auth/signin")
  await expect(page.getByRole("button", { name: /sign in with google/i })).toBeVisible()

  // Automatic authentication with Google OAuth
  if (testEmail && testPassword && process.env.AUTH_MANUAL !== "true") {
    console.log("🔑 Starting automatic Google OAuth login...")
    console.log("   Email:", testEmail)
    console.log(
      "   Password:",
      testPassword.substring(0, 4) + "..." + testPassword.substring(testPassword.length - 4)
    )

    // Click Sign in with Google
    await page.getByRole("button", { name: /sign in with google/i }).click()

    // Wait for Google login page
    await page.waitForURL(/accounts\.google\.com/, { timeout: 10000 })

    // Enter email
    console.log("   Entering email...")
    await page.waitForSelector('input[type="email"]', { state: "visible", timeout: 10000 })
    await page.fill('input[type="email"]', testEmail)
    await page.click("#identifierNext, button:has-text('Next')")

    // Wait for password field
    console.log("   Entering password...")
    await page.waitForSelector('input[type="password"]', { state: "visible", timeout: 10000 })
    await page.fill('input[type="password"]', testPassword)
    await page.click("#passwordNext, button:has-text('Next')")

    // Handle potential security prompts or consent screens
    // Google OAuth can have multiple consent screens
    const handleConsentScreen = async () => {
      await page.waitForTimeout(2000)
      const url = page.url()
      console.log("   Current URL:", url)

      if (url.includes("accounts.google.com")) {
        // Look for any consent button (Continuar, Continue, Permitir, Allow)
        const consentButton = page.getByRole("button", {
          name: /Continuar|Continue|Permitir|Allow/i,
        })
        try {
          await consentButton.waitFor({ state: "visible", timeout: 5000 })
          const buttonText = await consentButton.textContent()
          console.log(`   Clicking "${buttonText}" button...`)
          await consentButton.click()
          return true // Found and clicked a button
        } catch {
          return false // No button found
        }
      }
      return false
    }

    // Handle up to 3 consent screens
    for (let i = 0; i < 3; i++) {
      const hadConsent = await handleConsentScreen()
      if (!hadConsent) break
      console.log(`   Consent screen ${i + 1} handled`)
    }

    // Wait for redirect back to app
    console.log("   Waiting for redirect to app...")
    await page.waitForURL(/localhost:3003/, { timeout: 30000 })

    // Wait for dashboard
    console.log("   Waiting for dashboard...")
    await page.waitForURL(/\/(dashboard|en\/dashboard)/, { timeout: 30000 })
    console.log("✅ Automatic authentication successful!")
  }
  // Manual authentication mode
  else if (process.env.AUTH_MANUAL === "true") {
    console.log("\n" + "=".repeat(60))
    console.log("🔐 MANUAL AUTHENTICATION MODE")
    console.log("=".repeat(60))
    console.log("\n1. A browser window will open")
    console.log("2. Click 'Sign in with Google' and complete the OAuth flow")
    console.log("3. Wait until you reach the dashboard")
    console.log("4. Press Enter in this terminal to continue\n")
    console.log("The auth state will be saved for future test runs.")
    console.log("=".repeat(60) + "\n")

    // Click the Google sign-in button to start OAuth
    await page.getByRole("button", { name: /sign in with google/i }).click()

    // Pause and wait for manual completion
    await page.pause()

    // After manual login, verify we're authenticated
    await page.waitForURL(/\/dashboard/, { timeout: 60000 })
    console.log("✅ Authentication successful!")
  }
  // No credentials provided
  else {
    console.log("\n" + "=".repeat(60))
    console.log("⚠️  NO AUTHENTICATION CREDENTIALS")
    console.log("=".repeat(60))
    console.log("\nTo enable automatic authentication, set environment variables:")
    console.log("\n  export TEST_USER_EMAIL='your-email@example.com'")
    console.log("  export TEST_USER_PASSWORD='your-password'")
    console.log("\nOr run with manual mode:")
    console.log("\n  AUTH_MANUAL=true make docs-screenshots\n")
    console.log("=".repeat(60) + "\n")

    // Save empty auth state so tests can still run
    await ensureAuthDir()
    await page.context().storageState({ path: AUTH_FILE })
    return
  }

  // Save authentication state
  await ensureAuthDir()
  await page.context().storageState({ path: AUTH_FILE })
  console.log("💾 Auth state saved to", AUTH_FILE)
})

async function ensureAuthDir() {
  const authDir = path.dirname(AUTH_FILE)
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true })
  }
}
