import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createOrganizationFixture,
  createTeamFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Teams (e2e)", () => {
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

  describe("POST /organizations/:organizationId/teams", () => {
    it("should create team as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/teams`)
        .send({
          name: "Engineering Team",
          description: "Our dev team",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        name: "Engineering Team",
        description: "Our dev team",
        organizationId: org.id,
      })
      expect(response.body.id).toBeDefined()

      // Verify in database
      const team = await prisma.team.findUnique({
        where: { id: response.body.id },
        include: { members: true },
      })
      expect(team).not.toBeNull()
      expect(team!.members).toHaveLength(1)
      expect(team!.members[0].userId).toBe(org.owner.id)
      expect(team!.members[0].role).toBe("LEAD")
    })

    it("should create team as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/teams`)
        .send({ name: "Design Team" })
        .expect(201)

      expect(response.body.name).toBe("Design Team")
    })

    it("should reject team creation by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/teams`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should reject name shorter than 2 characters", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/teams`)
        .send({ name: "A" })
        .expect(400)
    })

    it("should reject missing name", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/teams`)
        .send({ description: "No name" })
        .expect(400)
    })

    it("should reject duplicate team name in same org", async () => {
      const org = await createOrganizationFixture()
      await createTeamFixture({
        organizationId: org.id,
        name: "Engineering",
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/teams`)
        .send({ name: "Engineering" })
        .expect(400)
    })

    it("should allow same team name in different orgs", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      await createTeamFixture({
        organizationId: org1.id,
        name: "Engineering",
        createdById: org1.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/teams`)
        .send({ name: "Engineering" })
        .expect(201)

      expect(response.body.name).toBe("Engineering")
    })
  })

  describe("GET /organizations/:organizationId/teams", () => {
    it("should list all teams for OWNER", async () => {
      const org = await createOrganizationFixture()
      await createTeamFixture({
        organizationId: org.id,
        name: "Team 1",
        createdById: org.owner.id,
      })
      await createTeamFixture({
        organizationId: org.id,
        name: "Team 2",
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/teams`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should list teams for MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/teams`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should return empty array for org with no teams", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/teams`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should deny list for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/teams`).expect(403)
    })

    it("should not include soft-deleted teams", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      // Soft delete the team
      await prisma.team.update({
        where: { id: team.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/teams`)
        .expect(200)

      expect(response.body).toEqual([])
    })
  })

  describe("DELETE /organizations/:organizationId/teams/:teamId", () => {
    it("should delete team as org OWNER", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/teams/${team.id}`)
        .expect(200)

      // Verify soft deleted
      const deleted = await prisma.team.findUnique({
        where: { id: team.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should delete team as org ADMIN", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/teams/${team.id}`)
        .expect(200)
    })

    it("should deny deletion by TEAM_LEAD (not org admin)", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: memberUser.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/teams/${team.id}`)
        .expect(403)
    })

    it("should deny deletion by org MEMBER", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/teams/${team.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent team", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/teams/non-existent-id`)
        .expect(404)
    })
  })
})
