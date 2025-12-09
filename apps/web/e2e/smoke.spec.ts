import { expect, test } from "@playwright/test"

test.describe("Smoke Tests", () => {
  test("homepage loads successfully", async ({ page }) => {
    await page.goto("/")

    // Verify the page loads without errors
    await expect(page).toHaveTitle(/crocova/i)
  })

  test("login page is accessible", async ({ page }) => {
    await page.goto("/en/auth/signin")

    // Verify sign in with Google button is visible
    await expect(page.getByRole("button", { name: /sign in with google/i })).toBeVisible()
  })

  test("redirects to locale when accessing root", async ({ page }) => {
    await page.goto("/")

    // Should redirect to locale-prefixed route
    await expect(page).toHaveURL(/\/(en|es|pt-BR)/)
  })
})
