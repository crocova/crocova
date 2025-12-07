import { INestApplication } from "@nestjs/common"
import { JobPostingStatus, OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createDepartmentFixture,
  createJobPostingFixture,
  createOrganizationFixture,
  createUserFixture,
  ensureTestCountry2Fixture,
  ensureTestCountryFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Job Postings (e2e)", () => {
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

  describe("POST /organizations/:organizationId/job-postings", () => {
    it("should create job posting as OWNER", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Senior Software Engineer",
          description: "We are looking for a senior software engineer to join our team.",
          locations: [{ countryId: testCountry.id, isRemote: false }],
        })
        .expect(201)

      expect(response.body).toMatchObject({
        title: "Senior Software Engineer",
        organizationId: org.id,
        status: "DRAFT",
      })
      expect(response.body.id).toBeDefined()

      // Verify in database
      const jobPosting = await prisma.jobPosting.findUnique({
        where: { id: response.body.id },
        include: { locations: true },
      })
      expect(jobPosting).not.toBeNull()
      expect(jobPosting!.locations).toHaveLength(1)
    })

    it("should create job posting as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Product Manager",
          description: "Looking for an experienced product manager.",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(201)

      expect(response.body.title).toBe("Product Manager")
    })

    it("should create job posting as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Designer",
          description: "We need a talented designer to join us.",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(201)

      expect(response.body.title).toBe("Designer")
    })

    it("should reject creation by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Should Fail",
          description: "This should not be created.",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(403)
    })

    it("should reject creation by non-member", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Should Fail",
          description: "This should not be created.",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(403)
    })

    it("should reject missing title", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          description: "No title provided.",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(400)
    })

    it("should reject title shorter than 3 characters", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "AB",
          description: "Title is too short.",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(400)
    })

    it("should reject missing description", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Valid Title",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(400)
    })

    it("should reject description shorter than 10 characters", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Valid Title",
          description: "Short",
          locations: [{ countryId: testCountry.id }],
        })
        .expect(400)
    })

    it("should reject missing locations", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Valid Title",
          description: "Valid description that is long enough.",
        })
        .expect(400)
    })

    it("should reject empty locations array", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Valid Title",
          description: "Valid description that is long enough.",
          locations: [],
        })
        .expect(400)
    })

    it("should create with department association", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Backend Developer",
          description: "Looking for a backend developer to join Engineering.",
          departmentId: department.id,
          locations: [{ countryId: testCountry.id }],
        })
        .expect(201)

      expect(response.body.departmentId).toBe(department.id)
    })

    it("should create with multiple locations", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const testCountry2 = await ensureTestCountry2Fixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings`)
        .send({
          title: "Remote Engineer",
          description: "This role can be based in multiple locations.",
          locations: [
            { countryId: testCountry.id, isRemote: false },
            { countryId: testCountry2.id, isRemote: true },
          ],
        })
        .expect(201)

      // Verify locations were created
      const jobPosting = await prisma.jobPosting.findUnique({
        where: { id: response.body.id },
        include: { locations: true },
      })
      expect(jobPosting!.locations).toHaveLength(2)
    })
  })

  describe("GET /organizations/:organizationId/job-postings", () => {
    it("should list job postings for all org roles", async () => {
      const org = await createOrganizationFixture()
      await createJobPostingFixture({ organizationId: org.id, createdById: org.owner.id })
      await createJobPostingFixture({ organizationId: org.id, createdById: org.owner.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.total).toBe(2)
    })

    it("should return empty for org with no job postings", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings`)
        .expect(200)

      expect(response.body.data).toEqual([])
      expect(response.body.total).toBe(0)
    })

    it("should filter by status", async () => {
      const org = await createOrganizationFixture()
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.DRAFT,
      })
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings?status=PUBLISHED`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].status).toBe("PUBLISHED")
    })

    it("should filter by departmentId", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        departmentId: department.id,
      })
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings?departmentId=${department.id}`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].department.id).toBe(department.id)
    })

    it("should support pagination", async () => {
      const org = await createOrganizationFixture()
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        title: "Job 1",
      })
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        title: "Job 2",
      })
      await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        title: "Job 3",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings?limit=2&offset=0`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.total).toBe(3)
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/job-postings`).expect(403)
    })

    it("should not include soft-deleted job postings", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      // Soft delete
      await prisma.jobPosting.update({
        where: { id: jobPosting.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings`)
        .expect(200)

      expect(response.body.data).toEqual([])
    })
  })

  describe("GET /organizations/:organizationId/job-postings/:jobPostingId", () => {
    it("should get job posting details with locations", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: jobPosting.id,
        title: jobPosting.title,
        organizationId: org.id,
      })
      expect(response.body.locations).toBeDefined()
      expect(response.body.locations.length).toBeGreaterThanOrEqual(1)
    })

    it("should include department info if assigned", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        departmentId: department.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)

      expect(response.body.department).toMatchObject({
        id: department.id,
        name: department.name,
      })
    })

    it("should include createdBy user info", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)

      expect(response.body.createdBy).toBeDefined()
      expect(response.body.createdBy.id).toBe(org.owner.id)
    })

    it("should return 404 for non-existent job posting", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/non-existent-id`)
        .expect(404)
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(403)
    })
  })

  describe("PATCH /organizations/:organizationId/job-postings/:jobPostingId", () => {
    it("should update as OWNER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Updated Title" })
        .expect(200)

      expect(response.body.title).toBe("Updated Title")
    })

    it("should update as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ description: "Updated description that is long enough." })
        .expect(200)

      expect(response.body.description).toBe("Updated description that is long enough.")
    })

    it("should update as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Member Updated Title" })
        .expect(200)

      expect(response.body.title).toBe("Member Updated Title")
    })

    it("should deny update by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Should Fail" })
        .expect(403)
    })

    it("should update status from DRAFT to PUBLISHED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ status: "PUBLISHED" })
        .expect(200)

      expect(response.body.status).toBe("PUBLISHED")
    })

    it("should update department assignment", async () => {
      const org = await createOrganizationFixture()
      const department = await createDepartmentFixture({ organizationId: org.id })
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ departmentId: department.id })
        .expect(200)

      expect(response.body.departmentId).toBe(department.id)
    })

    it("should return 404 for non-existent job posting", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/non-existent-id`)
        .send({ title: "Should Fail" })
        .expect(404)
    })
  })

  describe("DELETE /organizations/:organizationId/job-postings/:jobPostingId", () => {
    it("should delete (soft delete) as OWNER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)

      // Verify soft deleted
      const deleted = await prisma.jobPosting.findUnique({
        where: { id: jobPosting.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should delete as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
    })

    it("should deny deletion by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(403)
    })

    it("should deny deletion by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent job posting", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/job-postings/non-existent-id`)
        .expect(404)
    })
  })

  describe("POST /organizations/:organizationId/job-postings/:jobPostingId/locations", () => {
    it("should add location as OWNER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const testCountry2 = await ensureTestCountry2Fixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings/${jobPosting.id}/locations`)
        .send({ countryId: testCountry2.id, isRemote: true })
        .expect(201)

      expect(response.body.countryId).toBe(testCountry2.id)
      expect(response.body.isRemote).toBe(true)
    })

    it("should add location as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const testCountry2 = await ensureTestCountry2Fixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings/${jobPosting.id}/locations`)
        .send({ countryId: testCountry2.id })
        .expect(201)

      expect(response.body.countryId).toBe(testCountry2.id)
    })

    it("should deny by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const testCountry2 = await ensureTestCountry2Fixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings/${jobPosting.id}/locations`)
        .send({ countryId: testCountry2.id })
        .expect(403)
    })

    it("should return 404 for non-existent job posting", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings/non-existent-id/locations`)
        .send({ countryId: testCountry.id })
        .expect(404)
    })
  })

  describe("DELETE /organizations/:organizationId/job-postings/:jobPostingId/locations/:locationId", () => {
    it("should remove location as OWNER", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const testCountry2 = await ensureTestCountry2Fixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        locations: [{ countryId: testCountry.id }, { countryId: testCountry2.id }],
      })
      const locationToRemove = jobPosting.locations[0]

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/locations/${locationToRemove.id}`
        )
        .expect(200)

      // Verify removed
      const updatedJobPosting = await prisma.jobPosting.findUnique({
        where: { id: jobPosting.id },
        include: { locations: { where: { deletedAt: null } } },
      })
      expect(updatedJobPosting!.locations).toHaveLength(1)
    })

    it("should deny by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const testCountry2 = await ensureTestCountry2Fixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        locations: [{ countryId: testCountry.id }, { countryId: testCountry2.id }],
      })
      const locationToRemove = jobPosting.locations[0]
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .delete(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/locations/${locationToRemove.id}`
        )
        .expect(403)
    })

    it("should prevent removing last location", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      const lastLocation = jobPosting.locations[0]

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/locations/${lastLocation.id}`
        )
        .expect(400)
    })

    it("should return 404 for non-existent location", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/job-postings/${jobPosting.id}/locations/non-existent-id`)
        .expect(404)
    })
  })

  describe("GET /public/job-postings/:jobPostingId (Public Endpoint)", () => {
    it("should get published job posting without auth", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      // No auth set
      MockJwtAuthGuard.resetUser()

      const response = await request(app.getHttpServer())
        .get(`/public/job-postings/${jobPosting.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: jobPosting.id,
        title: jobPosting.title,
      })
      expect(response.body.locations).toBeDefined()
    })

    it("should return 404 for non-existent job posting", async () => {
      await request(app.getHttpServer()).get("/public/job-postings/non-existent-id").expect(404)
    })

    it("should return 404 for DRAFT status job posting", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.DRAFT,
      })

      await request(app.getHttpServer()).get(`/public/job-postings/${jobPosting.id}`).expect(404)
    })

    it("should return 404 for CLOSED status job posting", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.CLOSED,
      })

      await request(app.getHttpServer()).get(`/public/job-postings/${jobPosting.id}`).expect(404)
    })
  })
})
