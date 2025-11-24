/**
 * Next.js Instrumentation Hook
 *
 * This file is automatically called by Next.js when the server starts.
 * We use it to display a startup banner with version and commit information.
 *
 * @see https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */

export async function register() {
  // Only run on server-side
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { displayStartupBanner } = await import("./lib/startup-banner")
    displayStartupBanner()
  }
}
