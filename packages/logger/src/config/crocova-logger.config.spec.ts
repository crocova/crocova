import { transports } from "winston"

import { createWinstonOptions } from "./crocova-logger.config"

describe("createWinstonOptions", () => {
  it("should create a Console transport with expected options", () => {
    const transport = createWinstonOptions()
    expect(transport).toBeInstanceOf(transports.Console)
    expect(transport.level).toBeDefined()
    expect(transport.format).toBeDefined()
    expect(transport.handleExceptions).toBe(true)
    expect(transport.handleRejections).toBe(true)
  })

  it("should respect LOG_LEVEL environment variable", () => {
    process.env.LOG_LEVEL = "warn"
    const transport = createWinstonOptions()
    expect(transport.level).toBe("warn")
    delete process.env.LOG_LEVEL
  })

  it("should default to debug in non-production, info in production", () => {
    process.env.NODE_ENV = "production"
    let transport = createWinstonOptions()
    expect(transport.level).toBe("info")
    process.env.NODE_ENV = "development"
    transport = createWinstonOptions()
    expect(transport.level).toBe("debug")
    delete process.env.NODE_ENV
  })
})
