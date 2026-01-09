import { INestApplication } from "@nestjs/common"
import { OrganizationRole, TeamRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  addTeamMemberFixture,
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

describe("Team Members (e2e)", () => {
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

  describe("GET /teams/:teamId/members", () => {
    it("should return list of team members for org OWNER", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/teams/${team.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].user).toBeDefined()
    })

    it("should return list of team members for org ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .get(`/teams/${team.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should return list for org MEMBER (not in team)", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/teams/${team.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should deny for non-org member", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/teams/${team.id}/members`).expect(403)
    })

    it("should return 404 for non-existent team", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer()).get("/teams/non-existent-id/members").expect(404)
    })

    it("should not include soft-deleted members", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const teamMembership = await addTeamMemberFixture(team.id, memberUser.id)

      // Soft delete the team membership
      await prisma.teamMember.update({
        where: { id: teamMembership.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/teams/${team.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(1) // Only the lead
    })
  })

  describe("POST /teams/:teamId/members", () => {
    it("should add member as org OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: memberUser.id })
        .expect(201)

      expect(response.body.userId).toBe(memberUser.id)
      expect(response.body.role).toBe("MEMBER")

      // Verify in database
      const membership = await prisma.teamMember.findFirst({
        where: { teamId: team.id, userId: memberUser.id },
      })
      expect(membership).not.toBeNull()
    })

    it("should add member as org ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: memberUser.id })
        .expect(201)

      expect(response.body.userId).toBe(memberUser.id)
    })

    it("should add member as TEAM_LEAD", async () => {
      const org = await createOrganizationFixture()
      const leadUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, leadUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: leadUser.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(leadUser))

      const response = await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: memberUser.id })
        .expect(201)

      expect(response.body.userId).toBe(memberUser.id)
    })

    it("should add member with LEAD role", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: memberUser.id, role: "LEAD" })
        .expect(201)

      expect(response.body.role).toBe("LEAD")
    })

    it("should deny add by regular team MEMBER", async () => {
      const org = await createOrganizationFixture()
      const teamMemberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, teamMemberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, teamMemberUser.id, TeamRole.MEMBER)
      const newUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, newUser.id)

      MockJwtAuthGuard.setUser(userToDto(teamMemberUser))

      await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: newUser.id })
        .expect(403)
    })

    it("should deny add by org MEMBER (not team lead)", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const newUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, newUser.id)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: newUser.id })
        .expect(403)
    })

    it("should reject when user is not org member", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const nonOrgUser = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: nonOrgUser.id })
        .expect(400)
    })

    it("should reject when user is already a team member", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: memberUser.id })
        .expect(400)
    })

    it("should reject when userId is missing", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer()).post(`/teams/${team.id}/members`).send({}).expect(400)
    })

    it("should reject invalid role", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/teams/${team.id}/members`)
        .send({ userId: memberUser.id, role: "INVALID" })
        .expect(400)
    })
  })

  describe("PATCH /teams/:teamId/members/:userId", () => {
    it("should update role as org OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/teams/${team.id}/members/${memberUser.id}`)
        .send({ role: "LEAD" })
        .expect(200)

      expect(response.body.role).toBe("LEAD")

      // Verify in database
      const membership = await prisma.teamMember.findFirst({
        where: { teamId: team.id, userId: memberUser.id },
      })
      expect(membership!.role).toBe("LEAD")
    })

    it("should update role as org ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/teams/${team.id}/members/${memberUser.id}`)
        .send({ role: "LEAD" })
        .expect(200)

      expect(response.body.role).toBe("LEAD")
    })

    it("should update role as TEAM_LEAD", async () => {
      const org = await createOrganizationFixture()
      const leadUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, leadUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: leadUser.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(leadUser))

      const response = await request(app.getHttpServer())
        .patch(`/teams/${team.id}/members/${memberUser.id}`)
        .send({ role: "LEAD" })
        .expect(200)

      expect(response.body.role).toBe("LEAD")
    })

    it("should deny update by team MEMBER", async () => {
      const org = await createOrganizationFixture()
      const teamMemberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, teamMemberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, teamMemberUser.id, TeamRole.MEMBER)
      const otherMember = await createUserFixture()
      await addOrganizationMemberFixture(org.id, otherMember.id)
      await addTeamMemberFixture(team.id, otherMember.id)

      MockJwtAuthGuard.setUser(userToDto(teamMemberUser))

      await request(app.getHttpServer())
        .patch(`/teams/${team.id}/members/${otherMember.id}`)
        .send({ role: "LEAD" })
        .expect(403)
    })

    it("should return 404 for non-existent team member", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/teams/${team.id}/members/non-existent-user`)
        .send({ role: "LEAD" })
        .expect(404)
    })

    it("should reject invalid role", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/teams/${team.id}/members/${memberUser.id}`)
        .send({ role: "INVALID" })
        .expect(400)
    })
  })

  describe("DELETE /teams/:teamId/members/:userId", () => {
    it("should remove member as org OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/teams/${team.id}/members/${memberUser.id}`)
        .expect(200)

      // Verify soft deleted
      const membership = await prisma.teamMember.findFirst({
        where: { teamId: team.id, userId: memberUser.id },
      })
      expect(membership!.deletedAt).not.toBeNull()
    })

    it("should remove member as org ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/teams/${team.id}/members/${memberUser.id}`)
        .expect(200)
    })

    it("should remove member as TEAM_LEAD", async () => {
      const org = await createOrganizationFixture()
      const leadUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, leadUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: leadUser.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(leadUser))

      await request(app.getHttpServer())
        .delete(`/teams/${team.id}/members/${memberUser.id}`)
        .expect(200)
    })

    it("should allow user to remove themselves", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/teams/${team.id}/members/${memberUser.id}`)
        .expect(200)
    })

    it("should deny remove by team MEMBER (not removing self)", async () => {
      const org = await createOrganizationFixture()
      const teamMemberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, teamMemberUser.id)
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await addTeamMemberFixture(team.id, teamMemberUser.id, TeamRole.MEMBER)
      const otherMember = await createUserFixture()
      await addOrganizationMemberFixture(org.id, otherMember.id)
      await addTeamMemberFixture(team.id, otherMember.id)

      MockJwtAuthGuard.setUser(userToDto(teamMemberUser))

      await request(app.getHttpServer())
        .delete(`/teams/${team.id}/members/${otherMember.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent team member", async () => {
      const org = await createOrganizationFixture()
      const team = await createTeamFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/teams/${team.id}/members/non-existent-user`)
        .expect(404)
    })
  })
})
