import { expect, test as setup } from "@playwright/test"

const authFile = "playwright/.auth/user.json"

/**
 * Authentication setup for E2E tests
 * This runs before other tests and saves auth state for reuse
 *
 * For now, we use mock authentication by injecting test tokens.
 * In production testing, you would replace this with real OAuth flow.
 */
setup("authenticate", async ({ page }) => {
  // Go to the app
  await page.goto("/en")

  // Mock authentication by setting tokens in localStorage
  await page.evaluate(() => {
    localStorage.setItem("accessToken", "test-access-token")
    localStorage.setItem("refreshToken", "test-refresh-token")
  })

  // Verify we can access a page (the tokens will be used for API calls)
  await page.goto("/en")

  // Wait for any initial load
  await expect(page.locator("body")).toBeVisible()

  // Save authentication state
  await page.context().storageState({ path: authFile })
})
