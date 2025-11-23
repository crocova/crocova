"use client"

import { useEffect } from "react"

/**
 * Client-side banner component
 * Displays version and commit information in the browser console
 */
export function ClientBanner() {
  useEffect(() => {
    // Always show banner in development and production
    // Can be disabled by setting NEXT_PUBLIC_HIDE_BANNER=true
    if (process.env.NEXT_PUBLIC_HIDE_BANNER === "true") {
      return
    }

    const version = process.env.NEXT_PUBLIC_APP_VERSION || "1.3.2"
    const commit = process.env.NEXT_PUBLIC_GIT_COMMIT || "unknown"
    const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME || new Date().toISOString()

    // Clear console first for clean output
    console.clear()

    // Simple ASCII art that's easy to read
    console.log(
      "%c   _____ _____   ____   _____ ______      __     \n" +
        "  / ____|  __ \\ / __ \\ / ____/ __ \\ \\    / /\\    \n" +
        " | |    | |__) | |  | | |   | |  | \\ \\  / /  \\   \n" +
        " | |    |  _  /| |  | | |   | |  | |\\ \\/ / /\\ \\  \n" +
        " | |____| | \\ \\| |__| | |___| |__| | \\  / ____ \\ \n" +
        "  \\_____|_|  \\_\\\\____/ \\_____\\____/   \\/_/    \\_\\",
      "color: #d946ef; font-weight: bold; font-size: 11px; font-family: 'Courier New', monospace; line-height: 1;"
    )

    console.log(
      "%cAI-Powered Recruitment Platform",
      "color: #888; font-size: 12px; font-family: system-ui; padding: 5px 0 15px 0;"
    )

    // Version info in a table for better readability
    console.table({
      Version: `v${version}`,
      Commit: commit.substring(0, 8),
      "Build Time": buildTime.substring(0, 19),
    })

    // Welcome message
    console.log(
      "%c🚀 Welcome to Crocova",
      "background: linear-gradient(90deg, #d946ef, #06b6d4); color: white; font-weight: bold; font-size: 16px; padding: 8px 16px; border-radius: 4px;"
    )

    // Info about console commands
    console.log(
      "%cTip: Type %cwindow.__crocova%c to access debug utilities",
      "color: #666; font-size: 11px;",
      "color: #06b6d4; font-family: 'Courier New', monospace; font-weight: bold;",
      "color: #666; font-size: 11px;"
    )

    // Add debug utilities to window
    if (typeof window !== "undefined") {
      const windowWithCrocova = window as unknown as Window & {
        __crocova: {
          version: string
          commit: string
          buildTime: string
          clearConsole: () => void
          showBanner: () => void
        }
      }
      windowWithCrocova.__crocova = {
        version,
        commit,
        buildTime,
        clearConsole: () => console.clear(),
        showBanner: () => {
          console.log("%cCROCOVA", "color: #d946ef; font-size: 24px; font-weight: bold;")
          console.table({ version, commit, buildTime })
        },
      }
    }
  }, [])

  return null
}
