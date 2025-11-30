import { NextResponse } from "next/server"

import packageJson from "@/package.json"

const startTime = Date.now()

export async function GET() {
  // Calculate uptime in seconds
  const uptime = (Date.now() - startTime) / 1000

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: packageJson.version,
    commit: process.env.GIT_COMMIT_HASH || "unknown",
    buildTime: process.env.BUILD_TIME || "unknown",
    uptime: uptime,
    environment: process.env.NODE_ENV || "development",
  })
}

// Disable caching for health checks
export const dynamic = "force-dynamic"
export const revalidate = 0
