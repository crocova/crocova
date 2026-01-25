import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createCareerPageFixture,
  createOrganizationFixture,
  createPerkFixture,
  createPerksFixture,
  createUserFixture,
  getCareerPageFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
  MockPermissionsGuard,
} from "../../utils"

describe("Career Page Perks (e2e)", () => {
  let app: INestApplication
  let prisma: ReturnType<typeof getTestPrismaClient>

  beforeAll(async () => {
    app = await createTestApp()
    prisma = getTestPrismaClient()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  beforeEach(async () => {
    await cleanDatabase()
    MockJwtAuthGuard.resetUser()
    MockPermissionsGuard.reset()
  })

  function userToDto(user: {
    id: string
    email: string
    name: string | null
    image: string | null
    role: UserRole
    status: UserStatus
    currentOrganizationId: string | null
    emailVerified: Date | null
    createdAt: Date
    updatedAt: Date
    lastLoginAt: Date | null
  }): UserDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role,
      status: user.status,
      currentOrganizationId: user.currentOrganizationId,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLoginAt: user.lastLoginAt,
      timezoneId: "test-timezone-id",
      timezone: {
        id: "test-timezone-id",
        code: "UTC",
        label: "UTC",
        utcOffset: "+00:00",
        region: "UTC",
      },
    }
  }

  describe("POST /organizations/:organizationId/career-page/perks", () => {
    it("should create perk with all fields", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "heart",
          title: "Health Insurance",
          description: "Full medical, dental, and vision coverage",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        icon: "heart",
        title: "Health Insurance",
        description: "Full medical, dental, and vision coverage",
      })
      expect(response.body.id).toBeDefined()
      expect(response.body.order).toBe(0)
    })

    it("should create perk with minimal fields (icon + title)", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "clock",
          title: "Flexible Hours",
        })
        .expect(201)

      expect(response.body.icon).toBe("clock")
      expect(response.body.title).toBe("Flexible Hours")
      expect(response.body.description).toBeNull()
    })

    it("should auto-assign order when not provided", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      // Create two existing perks
      await createPerksFixture(careerPage.id, 2)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "star",
          title: "New Perk",
        })
        .expect(201)

      // Should be assigned order 2 (after existing 0, 1)
      expect(response.body.order).toBe(2)
    })

    it("should assign order 0 to first perk", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "first",
          title: "First Perk",
        })
        .expect(201)

      expect(response.body.order).toBe(0)
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "test",
          title: "Test Perk",
        })
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "test",
          title: "Test Perk",
        })
        .expect(403)
    })

    it("should return 403 for viewer when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "test",
          title: "Test Perk",
        })
        .expect(403)
    })

    it("should validate icon is required", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          title: "Missing Icon",
        })
        .expect(400)
    })

    it("should validate title is required", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/perks`)
        .send({
          icon: "star",
        })
        .expect(400)
    })
  })

  describe("PATCH /organizations/:organizationId/career-page/perks/:perkId", () => {
    it("should update perk icon", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "old-icon",
        title: "Test Perk",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/${perk.id}`)
        .send({
          icon: "new-icon",
        })
        .expect(200)

      expect(response.body.icon).toBe("new-icon")
      expect(response.body.title).toBe("Test Perk")
    })

    it("should update perk title", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "star",
        title: "Old Title",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/${perk.id}`)
        .send({
          title: "New Title",
        })
        .expect(200)

      expect(response.body.title).toBe("New Title")
    })

    it("should update perk description", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "star",
        title: "Perk",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/${perk.id}`)
        .send({
          description: "New description for the perk",
        })
        .expect(200)

      expect(response.body.description).toBe("New description for the perk")
    })

    it("should return 404 when perk not found", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/non-existent-id`)
        .send({
          icon: "test",
        })
        .expect(404)
    })

    it("should return 404 when trying to update perk from different career page", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const careerPage1 = await createCareerPageFixture({ organizationId: org1.id })
      await createCareerPageFixture({ organizationId: org2.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage1.id,
        icon: "star",
        title: "Org1 Perk",
      })
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      // Try to update org1's perk via org2's endpoint
      await request(app.getHttpServer())
        .patch(`/organizations/${org2.id}/career-page/perks/${perk.id}`)
        .send({
          icon: "hacked",
        })
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "star",
        title: "Test",
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/${perk.id}`)
        .send({
          title: "Should Fail",
        })
        .expect(403)
    })
  })

  describe("DELETE /organizations/:organizationId/career-page/perks/:perkId", () => {
    it("should soft delete perk (sets deletedAt)", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "trash",
        title: "To Be Deleted",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/perks/${perk.id}`)
        .expect(200)

      // Verify soft delete in database
      const deletedPerk = await prisma.careerPagePerk.findUnique({
        where: { id: perk.id },
      })
      expect(deletedPerk).not.toBeNull()
      expect(deletedPerk!.deletedAt).not.toBeNull()
    })

    it("should not return deleted perk in list", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk1 = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "keep",
        title: "Keep This",
        order: 0,
      })
      const perk2 = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "delete",
        title: "Delete This",
        order: 1,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Delete perk2
      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/perks/${perk2.id}`)
        .expect(200)

      // Get career page and verify perk2 is not included
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)

      expect(response.body.perks).toHaveLength(1)
      expect(response.body.perks[0].id).toBe(perk1.id)
    })

    it("should return 404 when perk not found", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/perks/non-existent-id`)
        .expect(404)
    })

    it("should return 404 when trying to delete perk from different career page", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const careerPage1 = await createCareerPageFixture({ organizationId: org1.id })
      await createCareerPageFixture({ organizationId: org2.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage1.id,
        icon: "star",
        title: "Org1 Perk",
      })
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      // Try to delete org1's perk via org2's endpoint
      await request(app.getHttpServer())
        .delete(`/organizations/${org2.id}/career-page/perks/${perk.id}`)
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perk = await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "star",
        title: "Test",
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/perks/${perk.id}`)
        .expect(403)
    })
  })

  describe("PATCH /organizations/:organizationId/career-page/perks/reorder", () => {
    it("should reorder perks correctly", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perks = await createPerksFixture(careerPage.id, 3)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Reverse the order
      const newOrder = [perks[2].id, perks[1].id, perks[0].id]

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/reorder`)
        .send({ ids: newOrder })
        .expect(200)

      // Verify new order in database
      const updatedCareerPage = await getCareerPageFixture(org.id)
      expect(updatedCareerPage!.perks[0].id).toBe(perks[2].id)
      expect(updatedCareerPage!.perks[0].order).toBe(0)
      expect(updatedCareerPage!.perks[1].id).toBe(perks[1].id)
      expect(updatedCareerPage!.perks[1].order).toBe(1)
      expect(updatedCareerPage!.perks[2].id).toBe(perks[0].id)
      expect(updatedCareerPage!.perks[2].order).toBe(2)
    })

    it("should handle partial reorder (subset of IDs)", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perks = await createPerksFixture(careerPage.id, 3)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Only reorder first two
      const partialOrder = [perks[1].id, perks[0].id]

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/reorder`)
        .send({ ids: partialOrder })
        .expect(200)

      // Verify - first two should be swapped, third unchanged
      const updatedCareerPage = await getCareerPageFixture(org.id)
      const orderedPerks = [...updatedCareerPage!.perks].sort((a, b) => a.order - b.order)

      expect(orderedPerks[0].id).toBe(perks[1].id)
      expect(orderedPerks[1].id).toBe(perks[0].id)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      const perks = await createPerksFixture(careerPage.id, 2)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/reorder`)
        .send({ ids: [perks[1].id, perks[0].id] })
        .expect(403)
    })

    it("should handle empty array gracefully", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Empty array should succeed (nothing to reorder)
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/reorder`)
        .send({ ids: [] })
        .expect(200)
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page/perks/reorder`)
        .send({ ids: ["some-id"] })
        .expect(404)
    })
  })
})
