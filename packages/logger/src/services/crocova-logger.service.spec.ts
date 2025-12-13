import { CrocovaLogger } from "./crocova-logger.service"

interface MockLogger {
  log: jest.Mock
  error: jest.Mock
  warn: jest.Mock
  debug: jest.Mock
  verbose: jest.Mock
}

describe("CrocovaLogger", () => {
  let loggerMock: MockLogger
  let crocovaLogger: CrocovaLogger

  beforeEach(() => {
    loggerMock = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
    }
    crocovaLogger = new CrocovaLogger(loggerMock as unknown as never, "TestContext")
  })

  it("should set context", () => {
    crocovaLogger.setContext("NewContext")
    // @ts-expect-error to access private property
    expect(crocovaLogger.context).toBe("NewContext")
  })

  it("should log with log()", () => {
    crocovaLogger.log("test message", { foo: "bar" })
    expect(loggerMock.log).toHaveBeenNthCalledWith(1, "test message", {
      traceId: expect.any(String),
      context: "TestContext",
    })
    expect(loggerMock.log).toHaveBeenNthCalledWith(
      2,
      { foo: "bar" },
      {
        traceId: expect.any(String),
        context: "TestContext",
      }
    )
  })

  it("should log with warn()", () => {
    crocovaLogger.warn("warn message", 123)
    expect(loggerMock.warn).toHaveBeenNthCalledWith(1, "warn message", {
      traceId: expect.any(String),
      context: "TestContext",
    })
    expect(loggerMock.warn).toHaveBeenNthCalledWith(2, 123, {
      traceId: expect.any(String),
      context: "TestContext",
    })
  })

  it("should log with debug()", () => {
    crocovaLogger.debug("debug message")
    expect(loggerMock.debug).toHaveBeenCalledWith("debug message", {
      traceId: expect.any(String),
      context: "TestContext",
    })
  })

  it("should log with verbose()", () => {
    crocovaLogger.verbose("verbose message")
    expect(loggerMock.verbose).toHaveBeenCalledWith("verbose message", {
      traceId: expect.any(String),
      context: "TestContext",
    })
  })

  it("should log error with Error object", () => {
    const err = new Error("fail")
    crocovaLogger.error(err, { extra: 1 })
    expect(loggerMock.error).toHaveBeenNthCalledWith(1, err, null, {
      traceId: expect.any(String),
      context: "TestContext",
    })
    expect(loggerMock.error).toHaveBeenNthCalledWith(2, { extra: 1 }, null, {
      traceId: expect.any(String),
      context: "TestContext",
    })
  })

  it("should log error with string", () => {
    crocovaLogger.error("fail", { extra: 2 })
    expect(loggerMock.error).toHaveBeenNthCalledWith(1, "fail", null, {
      traceId: expect.any(String),
      context: "TestContext",
    })
    expect(loggerMock.error).toHaveBeenNthCalledWith(2, { extra: 2 }, null, {
      traceId: expect.any(String),
      context: "TestContext",
    })
  })
})
