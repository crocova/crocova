import { INestApplication } from "@nestjs/common"
import { UserStatus } from "@prisma/client"
import * as request from "supertest"

import { createUserFixture } from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  generateExpiredAccessToken,
  generateValidAccessToken,
  generateValidRefreshToken,
  getTestPrismaClient,
} from "../../utils"

describe("Auth Events (e2e)", () => {
  let app: INestApplication
  let prisma: ReturnType<typeof getTestPrismaClient>

  beforeAll(async () => {
    app = await createTestApp({ mockAuth: false })
    prisma = getTestPrismaClient()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  beforeEach(async () => {
    await cleanDatabase()
  })

  describe("Event Logging", () => {
    it("should log USER_SIGN_OUT event on logout", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      })

      expect(events.length).toBe(1)
      expect(events[0].action).toBe("USER_SIGN_OUT")
      expect(events[0].userId).toBe(user.id)
    })

    it("should log TOKEN_REFRESHED event on token refresh", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const refreshToken = generateValidRefreshToken(user)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(201)

      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      })

      expect(events.length).toBe(1)
      expect(events[0].action).toBe("TOKEN_REFRESHED")
      expect(events[0].userId).toBe(user.id)
      expect(events[0].email).toBe(user.email)
    })

    it("should include user agent in logout event", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .set("User-Agent", "TestAgent/1.0")
        .expect(200)

      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
      })

      expect(events.length).toBe(1)
      expect(events[0].userAgent).toBe("TestAgent/1.0")
    })

    it("should NOT log event on failed auth attempt", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const expiredToken = generateExpiredAccessToken(user)

      // This should fail
      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${expiredToken}`)
        .expect(401)

      // No event should be logged for failed attempt
      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
      })

      expect(events.length).toBe(0)
    })

    it("should log multiple events in chronological order", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)
      const refreshToken = generateValidRefreshToken(user)

      // First action: refresh
      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(201)

      // Small delay
      await new Promise((resolve) => setTimeout(resolve, 10))

      // Second action: logout
      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
      })

      expect(events.length).toBe(2)
      expect(events[0].action).toBe("TOKEN_REFRESHED")
      expect(events[1].action).toBe("USER_SIGN_OUT")
      expect(events[0].createdAt.getTime()).toBeLessThan(events[1].createdAt.getTime())
    })

    it("should log events for different users separately", async () => {
      const user1 = await createUserFixture({ status: UserStatus.ACTIVE })
      const user2 = await createUserFixture({ status: UserStatus.ACTIVE })

      const accessToken1 = generateValidAccessToken(user1)
      const accessToken2 = generateValidAccessToken(user2)

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken1}`)
        .expect(200)

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken2}`)
        .expect(200)

      const events1 = await prisma.authEvent.findMany({
        where: { userId: user1.id },
      })

      const events2 = await prisma.authEvent.findMany({
        where: { userId: user2.id },
      })

      expect(events1.length).toBe(1)
      expect(events2.length).toBe(1)
      expect(events1[0].userId).toBe(user1.id)
      expect(events2[0].userId).toBe(user2.id)
    })

    it("should store createdAt timestamp for events", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)

      const beforeTime = new Date()

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      const afterTime = new Date()

      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
      })

      expect(events.length).toBe(1)
      expect(events[0].createdAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime())
      expect(events[0].createdAt.getTime()).toBeLessThanOrEqual(afterTime.getTime())
    })
  })
})
