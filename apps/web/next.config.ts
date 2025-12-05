import { execSync } from "child_process"
import type { NextConfig } from "next"

// Get git commit hash - prefer env var (from Docker build), fallback to git command
function getGitCommitHash(): string {
  if (process.env.NEXT_PUBLIC_GIT_COMMIT && process.env.NEXT_PUBLIC_GIT_COMMIT !== "unknown") {
    return process.env.NEXT_PUBLIC_GIT_COMMIT
  }
  try {
    const commit = execSync("git rev-parse HEAD", { encoding: "utf-8" }).trim()
    return commit
  } catch {
    return "unknown"
  }
}

// Get build timestamp - prefer env var (from Docker build), fallback to current time
function getBuildTime(): string {
  if (process.env.NEXT_PUBLIC_BUILD_TIME) {
    return process.env.NEXT_PUBLIC_BUILD_TIME
  }
  return new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC"
}

// Get package version - prefer env var (from Docker build), fallback to package.json
function getPackageVersion(): string {
  if (process.env.NEXT_PUBLIC_APP_VERSION && process.env.NEXT_PUBLIC_APP_VERSION !== "0.0.0") {
    return process.env.NEXT_PUBLIC_APP_VERSION
  }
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
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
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
