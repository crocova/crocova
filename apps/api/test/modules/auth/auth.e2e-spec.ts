import { INestApplication } from "@nestjs/common"
import { UserStatus } from "@prisma/client"
import * as request from "supertest"

import { createSessionFixture, createUserFixture } from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  generateExpiredAccessToken,
  generateExpiredRefreshToken,
  generateInvalidRefreshToken,
  generateInvalidSignatureToken,
  generateMalformedToken,
  generateTokenForNonExistentUser,
  generateValidAccessToken,
  generateValidRefreshToken,
  getTestPrismaClient,
} from "../../utils"

describe("Auth (e2e)", () => {
  let app: INestApplication
  let prisma: ReturnType<typeof getTestPrismaClient>

  beforeAll(async () => {
    // Use real auth (no mocking) for auth tests
    app = await createTestApp({ mockAuth: false })
    prisma = getTestPrismaClient()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  beforeEach(async () => {
    await cleanDatabase()
  })

  describe("GET /auth/profile", () => {
    it("should return user profile with valid access token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const token = generateValidAccessToken(user)

      const response = await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
      })
    })

    it("should reject request without Authorization header", async () => {
      await request(app.getHttpServer()).get("/auth/profile").expect(401)
    })

    it("should reject invalid token format (not Bearer)", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const token = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Basic ${token}`)
        .expect(401)
    })

    it("should reject expired access token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const token = generateExpiredAccessToken(user)

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject token with invalid signature", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const token = generateInvalidSignatureToken(user)

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject token for non-existent user", async () => {
      const token = generateTokenForNonExistentUser()

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject token for INACTIVE user", async () => {
      const user = await createUserFixture({ status: UserStatus.INACTIVE })
      const token = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject token for PENDING user", async () => {
      const user = await createUserFixture({ status: UserStatus.PENDING })
      const token = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject malformed JWT", async () => {
      const token = generateMalformedToken()

      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject empty Bearer token", async () => {
      await request(app.getHttpServer())
        .get("/auth/profile")
        .set("Authorization", "Bearer ")
        .expect(401)
    })
  })

  describe("POST /auth/refresh", () => {
    it("should return new tokens with valid refresh token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const refreshToken = generateValidRefreshToken(user)

      const response = await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(201)

      expect(response.body.accessToken).toBeDefined()
      expect(response.body.refreshToken).toBeDefined()
      expect(response.body.accessToken).not.toBe(refreshToken)
    })

    it("should reject request without Authorization header", async () => {
      await request(app.getHttpServer()).post("/auth/refresh").expect(401)
    })

    it("should reject expired refresh token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const refreshToken = generateExpiredRefreshToken(user)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(401)
    })

    it("should reject refresh token with invalid signature", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const refreshToken = generateInvalidRefreshToken(user)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(401)
    })

    it("should reject refresh token for INACTIVE user", async () => {
      const user = await createUserFixture({ status: UserStatus.INACTIVE })
      const refreshToken = generateValidRefreshToken(user)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(401)
    })

    it("should reject refresh token for non-existent user", async () => {
      // Create a token for a user that doesn't exist
      const fakeUser = {
        id: "non-existent-user-id",
        email: "fake@test.com",
        role: "USER" as const,
        status: UserStatus.ACTIVE,
      }
      const refreshToken = generateValidRefreshToken(fakeUser)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(401)
    })

    it("should reject using access token as refresh token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      // Access tokens are signed with different secret
      const accessToken = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(401)
    })

    it("should reject malformed refresh token", async () => {
      const token = generateMalformedToken()

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${token}`)
        .expect(401)
    })

    it("should reject empty refresh token", async () => {
      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", "Bearer ")
        .expect(401)
    })

    it("should log TOKEN_REFRESHED event on success", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const refreshToken = generateValidRefreshToken(user)

      await request(app.getHttpServer())
        .post("/auth/refresh")
        .set("Authorization", `Bearer ${refreshToken}`)
        .expect(201)

      // Check auth event was logged
      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
      })

      expect(events.length).toBe(1)
      expect(events[0].action).toBe("TOKEN_REFRESHED")
    })
  })

  describe("POST /auth/logout", () => {
    it("should logout successfully with valid access token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)
      await createSessionFixture(user.id)

      const response = await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      expect(response.body.message).toBe("Logged out successfully")
    })

    it("should handle logout without session token gracefully", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)

      // No session created
      const response = await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      expect(response.body.message).toBe("Logged out successfully")
    })

    it("should reject logout without auth", async () => {
      await request(app.getHttpServer()).post("/auth/logout").expect(401)
    })

    it("should reject logout with expired access token", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const expiredToken = generateExpiredAccessToken(user)

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${expiredToken}`)
        .expect(401)
    })

    it("should log USER_SIGN_OUT event on success", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)

      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      // Check auth event was logged
      const events = await prisma.authEvent.findMany({
        where: { userId: user.id },
      })

      expect(events.length).toBe(1)
      expect(events[0].action).toBe("USER_SIGN_OUT")
    })

    it("should handle double logout (idempotent)", async () => {
      const user = await createUserFixture({ status: UserStatus.ACTIVE })
      const accessToken = generateValidAccessToken(user)
      await createSessionFixture(user.id)

      // First logout
      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)

      // Second logout should still succeed
      await request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)
    })
  })
})
