import type { NextConfig } from "next"
import { execSync } from "child_process"

// Get git commit hash at build time
function getGitCommitHash(): string {
  try {
    const commit = execSync("git rev-parse HEAD", { encoding: "utf-8" }).trim()
    return commit
  } catch {
    return "unknown"
  }
}

// Get build timestamp
function getBuildTime(): string {
  return new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC"
}

// Get package version
function getPackageVersion(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const packageJson = require("./package.json")
    return packageJson.version
  } catch {
    return "unknown"
  }
}

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
  // Inject build-time environment variables for startup banner
  env: {
    // Server-side only
    GIT_COMMIT_HASH: getGitCommitHash(),
    BUILD_TIME: getBuildTime(),
    // Client-side (NEXT_PUBLIC_ prefix makes them available in browser)
    NEXT_PUBLIC_APP_VERSION: getPackageVersion(),
    NEXT_PUBLIC_GIT_COMMIT: getGitCommitHash(),
    NEXT_PUBLIC_BUILD_TIME: getBuildTime(),
  },
}

export default nextConfig
