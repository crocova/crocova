import { INestApplication } from "@nestjs/common"
import * as request from "supertest"

import { closeTestApp, createTestApp } from "../../utils"

describe("Health (e2e)", () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  describe("GET /health", () => {
    it("should return health status without authentication", async () => {
      const response = await request(app.getHttpServer()).get("/health").expect(200)

      expect(response.body).toBeDefined()
      expect(response.body.status).toBeDefined()
    })

    it("should return status ok or healthy", async () => {
      const response = await request(app.getHttpServer()).get("/health").expect(200)

      // Accept both "ok" (Terminus) and "healthy" (custom service)
      expect(["ok", "healthy"]).toContain(response.body.status)
    })

    it("should include timestamp", async () => {
      const response = await request(app.getHttpServer()).get("/health").expect(200)

      expect(response.body).toHaveProperty("timestamp")

      // Verify timestamp is valid ISO format
      const timestamp = new Date(response.body.timestamp)
      expect(timestamp.toString()).not.toBe("Invalid Date")
    })
  })

  describe("GET /health/live", () => {
    it("should return liveness status without authentication", async () => {
      const response = await request(app.getHttpServer()).get("/health/live").expect(200)

      expect(response.body).toBeDefined()
    })

    it("should return status and uptime", async () => {
      const response = await request(app.getHttpServer()).get("/health/live").expect(200)

      expect(response.body).toHaveProperty("status")
      expect(response.body).toHaveProperty("uptime")
      expect(typeof response.body.uptime).toBe("number")
      expect(response.body.uptime).toBeGreaterThanOrEqual(0)
    })

    it("should return alive status", async () => {
      const response = await request(app.getHttpServer()).get("/health/live").expect(200)

      expect(response.body.status).toBe("alive")
    })
  })

  describe("GET /health/ready", () => {
    it("should return readiness status without authentication", async () => {
      const response = await request(app.getHttpServer()).get("/health/ready").expect(200)

      expect(response.body).toBeDefined()
    })

    it("should return ready true when database connected", async () => {
      const response = await request(app.getHttpServer()).get("/health/ready").expect(200)

      expect(response.body).toHaveProperty("ready")
      expect(response.body.ready).toBe(true)
    })

    it("should include services array", async () => {
      const response = await request(app.getHttpServer()).get("/health/ready").expect(200)

      expect(response.body).toHaveProperty("services")
      expect(Array.isArray(response.body.services)).toBe(true)
      expect(response.body.services.length).toBeGreaterThan(0)
    })

    it("should list database and api services", async () => {
      const response = await request(app.getHttpServer()).get("/health/ready").expect(200)

      expect(response.body.services).toContain("database")
      expect(response.body.services).toContain("api")
    })
  })

  describe("GET /health/detailed", () => {
    it("should return detailed health without authentication", async () => {
      const response = await request(app.getHttpServer()).get("/health/detailed").expect(200)

      expect(response.body).toBeDefined()
      expect(response.body).toHaveProperty("status")
    })

    it("should include database status with responseTime", async () => {
      const response = await request(app.getHttpServer()).get("/health/detailed").expect(200)

      expect(response.body).toHaveProperty("services")
      expect(response.body.services).toHaveProperty("database")
      expect(response.body.services.database).toHaveProperty("status")
      expect(response.body.services.database.status).toBe("connected")
      expect(response.body.services.database).toHaveProperty("responseTime")
      expect(typeof response.body.services.database.responseTime).toBe("number")
    })

    it("should include memory metrics", async () => {
      const response = await request(app.getHttpServer()).get("/health/detailed").expect(200)

      expect(response.body.services).toHaveProperty("memory")
      expect(response.body.services.memory).toHaveProperty("used")
      expect(response.body.services.memory).toHaveProperty("free")
      expect(response.body.services.memory).toHaveProperty("total")
      expect(response.body.services.memory).toHaveProperty("percentage")
      expect(typeof response.body.services.memory.percentage).toBe("number")
      expect(response.body.services.memory.percentage).toBeGreaterThanOrEqual(0)
      expect(response.body.services.memory.percentage).toBeLessThanOrEqual(100)
    })

    it("should include API status with port and pid", async () => {
      const response = await request(app.getHttpServer()).get("/health/detailed").expect(200)

      expect(response.body.services).toHaveProperty("api")
      expect(response.body.services.api).toHaveProperty("status")
      expect(response.body.services.api.status).toBe("running")
      expect(response.body.services.api).toHaveProperty("port")
      expect(response.body.services.api).toHaveProperty("pid")
      expect(typeof response.body.services.api.pid).toBe("number")
    })

    it("should return status healthy when all systems normal", async () => {
      const response = await request(app.getHttpServer()).get("/health/detailed").expect(200)

      expect(response.body.status).toBe("healthy")
    })

    it("should include timestamp and uptime", async () => {
      const response = await request(app.getHttpServer()).get("/health/detailed").expect(200)

      expect(response.body).toHaveProperty("timestamp")
      expect(response.body).toHaveProperty("uptime")
      expect(typeof response.body.uptime).toBe("number")

      // Verify timestamp is valid ISO format
      const timestamp = new Date(response.body.timestamp)
      expect(timestamp.toString()).not.toBe("Invalid Date")
    })
  })
})
