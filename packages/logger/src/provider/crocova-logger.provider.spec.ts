import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston"

import { CrocovaLogger } from "../services/crocova-logger.service"
import { createCrocovaLoggerProvider, getLoggerToken } from "./crocova-logger.provider"

describe("getLoggerToken", () => {
  it("should return a unique token for a given context", () => {
    expect(getLoggerToken("MyContext")).toBe("CrocovaLogger_MyContext")
    expect(getLoggerToken("Other")).toBe("CrocovaLogger_Other")
  })
})

describe("createCrocovaLoggerProvider", () => {
  it("should return a FactoryProvider with correct provide and inject", () => {
    const context = "FeatureX"
    const provider = createCrocovaLoggerProvider(context)
    expect(provider.provide).toBe("CrocovaLogger_FeatureX")
    expect(provider.inject).toEqual([WINSTON_MODULE_NEST_PROVIDER])
    expect(typeof provider.useFactory).toBe("function")
  })

  it("should create a CrocovaLogger instance with the given logger and context", () => {
    const context = "TestFeature"
    const fakeLogger = {}
    const provider = createCrocovaLoggerProvider(context)
    const instance = provider.useFactory(fakeLogger)
    expect(instance).toBeInstanceOf(CrocovaLogger)
    // @ts-expect-error to access private property
    expect(instance.context).toBe("TestFeature")
    // @ts-expect-error to access private property
    expect(instance.logger).toBe(fakeLogger)
  })
})
