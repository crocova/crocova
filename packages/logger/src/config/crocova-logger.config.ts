import * as util from "util"

import * as winston from "winston"
import { format, transports } from "winston"

interface LogContext {
  context?: string
  traceId?: string
  [key: string]: unknown
}

const appName = process.env.APP_NAME || "crocova-app"

const yellow = (text: string) => `\x1b[33m${text}\x1b[0m`

const prettyFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ context, level, timestamp, message, ...meta }) => {
    const messageContext = (context as LogContext)?.context || "App"
    const withoutContext = Object.fromEntries(
      Object.entries(context || {}).filter(([key]) => key !== "context")
    )
    const messageMeta = {
      ...withoutContext,
    }
    const metaWithoutSymbols = Object.fromEntries(
      Object.entries(meta).filter(([key]) => typeof key === "string" && key !== "stack")
    )
    if (process.env.LOGS_METADATA === "true") {
      metaWithoutSymbols.metadata = {
        traceId: messageMeta.traceId,
      }
    }
    const prettyMeta = Object.keys(metaWithoutSymbols).length
      ? "\n" + util.inspect(metaWithoutSymbols, { colors: true, depth: null })
      : ""

    return `${yellow(`[${appName}]`)} ${timestamp}  ${level} ${yellow(`[${messageContext}]`)} ${message}${prettyMeta}`
  })
)

export const createWinstonOptions = (): transports.ConsoleTransportInstance => {
  const level = process.env.LOG_LEVEL || (process.env.NODE_ENV === "production" ? "info" : "debug")

  return new transports.Console({
    level,
    format: format.combine(prettyFormat),
    handleExceptions: true,
    handleRejections: true,
  })
}
