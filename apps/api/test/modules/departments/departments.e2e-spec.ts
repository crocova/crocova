import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createDepartmentFixture,
  createJobPostingFixture,
  createOrganizationFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Departments (e2e)", () => {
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
    }
  }

  describe("POST /organizations/:organizationId/departments", () => {
    it("should create department as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({
          name: "Engineering",
          description: "Engineering department",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        name: "Engineering",
        description: "Engineering department",
        organizationId: org.id,
      })
      expect(response.body.id).toBeDefined()

      // Verify in database
      const department = await prisma.department.findUnique({
        where: { id: response.body.id },
      })
      expect(department).not.toBeNull()
      expect(department!.name).toBe("Engineering")
    })

    it("should create department as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ name: "Sales" })
        .expect(201)

      expect(response.body.name).toBe("Sales")
    })

    it("should reject department creation by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should reject department creation by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should reject department creation by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should reject duplicate department name in same org", async () => {
      const org = await createOrganizationFixture()
      await createDepartmentFixture({
        organizationId: org.id,
        name: "Engineering",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ name: "Engineering" })
        .expect(400)
    })

    it("should reject name shorter than 2 characters", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ name: "A" })
        .expect(400)
    })

    it("should reject missing name", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/departments`)
        .send({ description: "No name" })
        .expect(400)
    })

    it("should allow same department name in different orgs", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      await createDepartmentFixture({
        organizationId: org1.id,
        name: "Engineering",
      })

      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/departments`)
        .send({ name: "Engineering" })
        .expect(201)

      expect(response.body.name).toBe("Engineering")
    })
  })

  describe("GET /organizations/:organizationId/departments", () => {
    it("should list all departments for OWNER", async () => {
      const org = await createOrganizationFixture()
      await createDepartmentFixture({ organizationId: org.id, name: "Engineering" })
      await createDepartmentFixture({ organizationId: org.id, name: "Sales" })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should list departments for MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      await createDepartmentFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should list departments for VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      await createDepartmentFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should return empty array for org with no departments", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should deny list for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/departments`).expect(403)
    })

    it("should not include soft-deleted departments", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })

      // Soft delete the department
      await prisma.department.update({
        where: { id: department.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should include job posting counts", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })

      // Create job postings for this department
      await createJobPostingFixture({
        organizationId: org.id,
        departmentId: department.id,
        createdById: org.owner.id,
      })
      await createJobPostingFixture({
        organizationId: org.id,
        departmentId: department.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].jobPostingCount).toBe(2)
    })
  })

  describe("GET /organizations/:organizationId/departments/:departmentId", () => {
    it("should get department details for org member", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments/${department.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: department.id,
        name: department.name,
        organizationId: org.id,
      })
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments/${department.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent department", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/departments/non-existent-id`)
        .expect(404)
    })
  })

  describe("PATCH /organizations/:organizationId/departments/:departmentId", () => {
    it("should update department as OWNER", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/departments/${department.id}`)
        .send({ name: "Updated Department Name" })
        .expect(200)

      expect(response.body.name).toBe("Updated Department Name")

      // Verify in database
      const updated = await prisma.department.findUnique({
        where: { id: department.id },
      })
      expect(updated!.name).toBe("Updated Department Name")
    })

    it("should update department as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/departments/${department.id}`)
        .send({ description: "New description" })
        .expect(200)

      expect(response.body.description).toBe("New description")
    })

    it("should deny update by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/departments/${department.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should deny update by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/departments/${department.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should reject duplicate department name", async () => {
      const org = await createOrganizationFixture()
      await createDepartmentFixture({ organizationId: org.id, name: "Existing Department" })
      const department2 = await createDepartmentFixture({
        organizationId: org.id,
        name: "Department 2",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/departments/${department2.id}`)
        .send({ name: "Existing Department" })
        .expect(400)
    })

    it("should return 404 for non-existent department", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/departments/non-existent-id`)
        .send({ name: "Should Fail" })
        .expect(404)
    })
  })

  describe("DELETE /organizations/:organizationId/departments/:departmentId", () => {
    it("should delete (soft delete) department as OWNER", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/departments/${department.id}`)
        .expect(200)

      // Verify soft deleted
      const deleted = await prisma.department.findUnique({
        where: { id: department.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should delete department as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/departments/${department.id}`)
        .expect(200)
    })

    it("should deny deletion by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/departments/${department.id}`)
        .expect(403)
    })

    it("should deny deletion by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/departments/${department.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent department", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/departments/non-existent-id`)
        .expect(404)
    })
  })
})
