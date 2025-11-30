import { execSync } from "child_process"
import fs from "fs"
import path from "path"

import boxen from "boxen"
import chalk from "chalk"

interface BannerConfig {
  version: string
  commit?: string
  buildTime?: string
  port?: string
}

function getGitCommitHash(): string {
  try {
    // Try to get from environment variable first (set during build)
    if (process.env.GIT_COMMIT_HASH) {
      return process.env.GIT_COMMIT_HASH.substring(0, 8)
    }

    // Fallback: try to get from git command
    const commit = execSync("git rev-parse HEAD", { encoding: "utf-8" }).trim()
    return commit.substring(0, 8)
  } catch {
    return "unknown"
  }
}

function getPackageVersion(): string {
  try {
    const packageJsonPath = path.join(process.cwd(), "package.json")
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"))
    return packageJson.version
  } catch {
    return "unknown"
  }
}

function getBuildTime(): string {
  try {
    // Check if BUILD_TIME env var is set (from build process)
    if (process.env.BUILD_TIME) {
      return process.env.BUILD_TIME
    }

    // Fallback to current time
    return new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC"
  } catch {
    return new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC"
  }
}

export function displayStartupBanner(): void {
  const config: BannerConfig = {
    version: getPackageVersion(),
    commit: getGitCommitHash(),
    buildTime: getBuildTime(),
    port: process.env.PORT || "3000",
  }

  // Create ASCII art logo
  const logo = `${chalk.magenta.bold(
    `██████╗██████╗  ██████╗  ██████╗ ██████╗ ██╗   ██╗ █████╗
██╔════╝██╔══██╗██╔═══██╗██╔════╝██╔═══██╗██║   ██║██╔══██╗
██║     ██████╔╝██║   ██║██║     ██║   ██║██║   ██║███████║
██║     ██╔══██╗██║   ██║██║     ██║   ██║╚██╗ ██╔╝██╔══██║
╚██████╗██║  ██║╚██████╔╝╚██████╗╚██████╔╝ ╚████╔╝ ██║  ██║
 ╚═════╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═════╝   ╚═══╝  ╚═╝  ╚═╝`
  )}

${chalk.gray("AI-Powered Recruitment Platform")}

${chalk.gray("Version:")}  ${chalk.white.bold("v" + config.version)}
${chalk.gray("Commit:")}   ${chalk.yellow(config.commit || "unknown")}
${chalk.gray("Built:")}    ${chalk.white(config.buildTime || "unknown")}`

  // Create the boxed banner
  const boxedBanner = boxen(logo, {
    padding: 1,
    borderColor: "cyan",
    borderStyle: "double",
    title: "CROCOVA",
    titleAlignment: "center",
  })

  console.log(boxedBanner)
  console.log()
  console.log(
    `${chalk.green("🚀 Server starting on port")} ${chalk.white.bold(config.port)}${chalk.green("...")}`
  )
  console.log(chalk.gray("━".repeat(60)))
  console.log()
}

/**
 * Client-side version of the banner (plain text, no colors)
 * Can be called from browser console
 */
export function getClientBanner(): string {
  const version = process.env.NEXT_PUBLIC_APP_VERSION || "unknown"
  const commit = process.env.NEXT_PUBLIC_GIT_COMMIT || "unknown"
  const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME || "unknown"

  return `
╔══════════════════════════════════════════════════════════╗
║                      CROCOVA                             ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  ██████╗██████╗  ██████╗  ██████╗ ██████╗ ██╗   ██╗ █████╗  ║
║ ██╔════╝██╔══██╗██╔═══██╗██╔════╝██╔═══██╗██║   ██║██╔══██╗ ║
║ ██║     ██████╔╝██║   ██║██║     ██║   ██║██║   ██║███████║ ║
║ ██║     ██╔══██╗██║   ██║██║     ██║   ██║╚██╗ ██╔╝██╔══██║ ║
║ ╚██████╗██║  ██║╚██████╔╝╚██████╗╚██████╔╝ ╚████╔╝ ██║  ██║ ║
║  ╚═════╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═════╝   ╚═══╝  ╚═╝  ╚═╝  ║
║                                                          ║
║       AI-Powered Recruitment Platform                   ║
║                                                          ║
║  Version:  v${version}
║  Commit:   ${commit}
║  Built:    ${buildTime}
║                                                          ║
╚══════════════════════════════════════════════════════════╝

🚀 Crocova - Transforming Recruitment with AI
`
}
