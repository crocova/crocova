import { INestApplication } from "@nestjs/common"
import { JobPostingStatus, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  addQuestionGroupToJobPostingFixture,
  createJobPostingFixture,
  createJobQuestionGroupFixture,
  createJobQuestionGroupsFixture,
  createJobQuestionGroupWithOptionsFixture,
  createOrganizationFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
  MockPermissionsGuard,
} from "../../utils"

describe("Job Question Groups (e2e)", () => {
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

  // ============================================================================
  // POST /organizations/:organizationId/job-question-groups (Create)
  // ============================================================================
  describe("POST /organizations/:organizationId/job-question-groups", () => {
    describe("Successful creation", () => {
      it("should create a question group with TEXT questions as OWNER", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Basic Application Questions",
            description: "Standard questions for all job applications",
            questions: [
              {
                type: "TEXT",
                label: "What is your expected salary?",
                placeholder: "e.g., $80,000",
                required: false,
                order: 0,
              },
              {
                type: "TEXTAREA",
                label: "Tell us about yourself",
                required: true,
                order: 1,
              },
            ],
          })
          .expect(201)

        expect(response.body).toMatchObject({
          name: "Basic Application Questions",
          description: "Standard questions for all job applications",
          organizationId: org.id,
          questionCount: 2,
        })
        expect(response.body.id).toBeDefined()
        expect(response.body.questions).toHaveLength(2)
        // Verify auto-generated IDs
        expect(response.body.questions[0].id).toMatch(/^q-/)
        expect(response.body.questions[1].id).toMatch(/^q-/)
      })

      it("should create a question group with RADIO/DROPDOWN questions", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Screening Questions",
            questions: [
              {
                type: "RADIO",
                label: "Are you authorized to work in the US?",
                required: true,
                order: 0,
                options: [
                  { id: "opt-1", label: "Yes", value: "yes", order: 0 },
                  { id: "opt-2", label: "No", value: "no", order: 1 },
                ],
              },
              {
                type: "DROPDOWN",
                label: "Years of experience",
                required: true,
                order: 1,
                options: [
                  { id: "opt-3", label: "0-2 years", value: "0-2", order: 0 },
                  { id: "opt-4", label: "3-5 years", value: "3-5", order: 1 },
                  { id: "opt-5", label: "5+ years", value: "5+", order: 2 },
                ],
              },
            ],
          })
          .expect(201)

        expect(response.body.questions[0].options).toHaveLength(2)
        expect(response.body.questions[1].options).toHaveLength(3)
      })

      it("should create a question group as ADMIN", async () => {
        const org = await createOrganizationFixture()
        const adminUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, adminUser.id, "Admin")

        MockJwtAuthGuard.setUser(userToDto(adminUser))

        const response = await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Admin Created Group",
            questions: [{ type: "TEXT", label: "Question 1", required: false, order: 0 }],
          })
          .expect(201)

        expect(response.body.name).toBe("Admin Created Group")
      })
    })

    describe("Permission boundaries", () => {
      it("should reject creation by MEMBER", async () => {
        const org = await createOrganizationFixture()
        const memberUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, memberUser.id, "Recruiter")

        MockJwtAuthGuard.setUser(userToDto(memberUser))
        MockPermissionsGuard.denyPermission("manage", "JobPosting")

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Should Fail",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(403)
      })

      it("should reject creation by VIEWER", async () => {
        const org = await createOrganizationFixture()
        const viewerUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, viewerUser.id, "Viewer")

        MockJwtAuthGuard.setUser(userToDto(viewerUser))
        MockPermissionsGuard.denyPermission("manage", "JobPosting")

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Should Fail",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(403)
      })

      it("should reject creation by non-member", async () => {
        const org = await createOrganizationFixture()
        const nonMember = await createUserFixture()

        MockJwtAuthGuard.setUser(userToDto(nonMember))
        MockPermissionsGuard.denyAll()

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Should Fail",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(403)
      })
    })

    describe("Validation", () => {
      it("should reject missing name", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(400)
      })

      it("should reject name shorter than 2 characters", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "A",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(400)
      })

      it("should reject empty questions array", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Empty Questions",
            questions: [],
          })
          .expect(400)
      })

      it("should reject RADIO question without options", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Invalid Radio",
            questions: [{ type: "RADIO", label: "Pick one", required: true }],
          })
          .expect(400)
      })

      it("should reject DROPDOWN question without options", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Invalid Dropdown",
            questions: [{ type: "DROPDOWN", label: "Select one", required: true }],
          })
          .expect(400)
      })
    })

    describe("Name uniqueness", () => {
      it("should reject duplicate name in same org", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Existing Group",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Existing Group",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(400)
      })

      it("should allow same name in different orgs", async () => {
        const org1 = await createOrganizationFixture()
        const org2 = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org1.id,
          createdById: org1.ownerId,
          name: "Shared Name",
        })

        MockJwtAuthGuard.setUser(userToDto(org2.owner))

        const response = await request(app.getHttpServer())
          .post(`/organizations/${org2.id}/job-question-groups`)
          .send({
            name: "Shared Name",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(201)

        expect(response.body.name).toBe("Shared Name")
      })

      it("should allow reusing name after soft-delete", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Recyclable Name",
        })

        // Soft delete the group
        await prisma.jobQuestionGroup.update({
          where: { id: group.id },
          data: { deletedAt: new Date() },
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .post(`/organizations/${org.id}/job-question-groups`)
          .send({
            name: "Recyclable Name",
            questions: [{ type: "TEXT", label: "Q1", required: false, order: 0 }],
          })
          .expect(201)

        expect(response.body.name).toBe("Recyclable Name")
      })
    })
  })

  // ============================================================================
  // GET /organizations/:organizationId/job-question-groups (List)
  // ============================================================================
  describe("GET /organizations/:organizationId/job-question-groups", () => {
    describe("Successful listing", () => {
      it("should return paginated results with creator info", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupsFixture(org.id, org.ownerId, 3)

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data).toHaveLength(3)
        expect(response.body.meta.total).toBe(3)
        expect(response.body.meta.page).toBe(1)
        // Verify creator info is included
        expect(response.body.data[0].createdBy).toBeDefined()
        expect(response.body.data[0].createdBy.email).toBe(org.owner.email)
      })

      it("should include question count", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          questions: [
            { type: "TEXT", label: "Q1", required: false },
            { type: "TEXT", label: "Q2", required: false },
            { type: "TEXT", label: "Q3", required: false },
          ],
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data[0].questionCount).toBe(3)
      })

      it("should return empty array for org with no groups", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data).toEqual([])
        expect(response.body.meta.total).toBe(0)
      })
    })

    describe("Search and filtering", () => {
      it("should search by name (case-insensitive)", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Engineering Interview Questions",
        })
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Sales Screening",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .query({ search: "engineering" })
          .expect(200)

        expect(response.body.data).toHaveLength(1)
        expect(response.body.data[0].name).toBe("Engineering Interview Questions")
        expect(response.body.meta.unfilteredTotal).toBe(2)
      })

      it("should search by description", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Group A",
          description: "Technical assessment questions",
        })
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Group B",
          description: "General questions",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .query({ search: "technical" })
          .expect(200)

        expect(response.body.data).toHaveLength(1)
        expect(response.body.data[0].name).toBe("Group A")
      })
    })

    describe("Sorting and pagination", () => {
      it("should sort by name ascending", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Zebra Questions",
        })
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Alpha Questions",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .query({ sortBy: "name", sortOrder: "asc" })
          .expect(200)

        expect(response.body.data[0].name).toBe("Alpha Questions")
        expect(response.body.data[1].name).toBe("Zebra Questions")
      })

      it("should paginate results correctly", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupsFixture(org.id, org.ownerId, 5)

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .query({ page: 2, limit: 2 })
          .expect(200)

        expect(response.body.data).toHaveLength(2)
        expect(response.body.meta.page).toBe(2)
        expect(response.body.meta.total).toBe(5)
        expect(response.body.meta.totalPages).toBe(3)
        expect(response.body.meta.hasNextPage).toBe(true)
        expect(response.body.meta.hasPreviousPage).toBe(true)
      })
    })

    describe("Permission boundaries", () => {
      it("should allow MEMBER to list groups", async () => {
        const org = await createOrganizationFixture()
        const memberUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, memberUser.id, "Recruiter")
        await createJobQuestionGroupFixture({ organizationId: org.id, createdById: org.ownerId })

        MockJwtAuthGuard.setUser(userToDto(memberUser))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data).toHaveLength(1)
      })

      it("should allow VIEWER to list groups", async () => {
        const org = await createOrganizationFixture()
        const viewerUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, viewerUser.id, "Viewer")
        await createJobQuestionGroupFixture({ organizationId: org.id, createdById: org.ownerId })

        MockJwtAuthGuard.setUser(userToDto(viewerUser))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data).toHaveLength(1)
      })

      it("should deny list for non-member", async () => {
        const org = await createOrganizationFixture()
        const nonMember = await createUserFixture()

        MockJwtAuthGuard.setUser(userToDto(nonMember))
        MockPermissionsGuard.denyAll()

        await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(403)
      })
    })

    describe("Data integrity", () => {
      it("should not include soft-deleted groups", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        // Soft delete the group
        await prisma.jobQuestionGroup.update({
          where: { id: group.id },
          data: { deletedAt: new Date() },
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data).toEqual([])
      })

      it("should only return groups from the requested org", async () => {
        const org1 = await createOrganizationFixture()
        const org2 = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org1.id,
          createdById: org1.ownerId,
          name: "Org1 Group",
        })
        await createJobQuestionGroupFixture({
          organizationId: org2.id,
          createdById: org2.ownerId,
          name: "Org2 Group",
        })

        MockJwtAuthGuard.setUser(userToDto(org1.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org1.id}/job-question-groups`)
          .expect(200)

        expect(response.body.data).toHaveLength(1)
        expect(response.body.data[0].name).toBe("Org1 Group")
      })
    })
  })

  // ============================================================================
  // GET /organizations/:organizationId/job-question-groups/:groupId (Get Details)
  // ============================================================================
  describe("GET /organizations/:organizationId/job-question-groups/:groupId", () => {
    describe("Successful retrieval", () => {
      it("should return full question details with options", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupWithOptionsFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(200)

        expect(response.body.id).toBe(group.id)
        expect(response.body.name).toBe(group.name)
        expect(response.body.questions).toHaveLength(2)
        expect(response.body.questions[0].options).toBeDefined()
        expect(response.body.createdBy).toBeDefined()
        expect(response.body.createdAt).toBeDefined()
        expect(response.body.updatedAt).toBeDefined()
      })
    })

    describe("Permission boundaries", () => {
      it("should allow all roles to view", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        // Test with a member
        const user = await createUserFixture()
        await addOrganizationMemberFixture(org.id, user.id)

        MockJwtAuthGuard.setUser(userToDto(user))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(200)

        expect(response.body.id).toBe(group.id)
      })

      it("should deny non-member access", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })
        const nonMember = await createUserFixture()

        MockJwtAuthGuard.setUser(userToDto(nonMember))
        MockPermissionsGuard.denyAll()

        await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(403)
      })

      it("should deny access to group from different org", async () => {
        const org1 = await createOrganizationFixture()
        const org2 = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org1.id,
          createdById: org1.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org2.owner))

        await request(app.getHttpServer())
          .get(`/organizations/${org2.id}/job-question-groups/${group.id}`)
          .expect(403)
      })
    })

    describe("Error cases", () => {
      it("should return 404 for non-existent group", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/non-existent-id`)
          .expect(404)
      })

      it("should return 404 for soft-deleted group", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        await prisma.jobQuestionGroup.update({
          where: { id: group.id },
          data: { deletedAt: new Date() },
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(404)
      })
    })
  })

  // ============================================================================
  // GET /organizations/:organizationId/job-question-groups/:groupId/affected-jobs
  // ============================================================================
  describe("GET /organizations/:organizationId/job-question-groups/:groupId/affected-jobs", () => {
    describe("Successful retrieval", () => {
      it("should return jobs that reference this group", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })
        const job1 = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          title: "Software Engineer",
          status: JobPostingStatus.PUBLISHED,
        })
        const job2 = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          title: "Product Manager",
          status: JobPostingStatus.DRAFT,
        })

        // Link group to both jobs
        await addQuestionGroupToJobPostingFixture(job1.id, group.id, 0)
        await addQuestionGroupToJobPostingFixture(job2.id, group.id, 0)

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}/affected-jobs`)
          .expect(200)

        expect(response.body.totalCount).toBe(2)
        expect(response.body.jobs).toHaveLength(2)
        expect(response.body.jobs.map((j: { title: string }) => j.title).sort()).toEqual([
          "Product Manager",
          "Software Engineer",
        ])
      })

      it("should return job status (DRAFT, PUBLISHED, CLOSED)", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })
        const job = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          status: JobPostingStatus.PUBLISHED,
        })
        await addQuestionGroupToJobPostingFixture(job.id, group.id, 0)

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}/affected-jobs`)
          .expect(200)

        expect(response.body.jobs[0].status).toBe("PUBLISHED")
      })

      it("should return empty for unused groups", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}/affected-jobs`)
          .expect(200)

        expect(response.body.totalCount).toBe(0)
        expect(response.body.jobs).toEqual([])
      })

      it("should not include soft-deleted job postings", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })
        const job = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })
        await addQuestionGroupToJobPostingFixture(job.id, group.id, 0)

        // Soft delete the job
        await prisma.jobPosting.update({
          where: { id: job.id },
          data: { deletedAt: new Date() },
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}/affected-jobs`)
          .expect(200)

        expect(response.body.totalCount).toBe(0)
        expect(response.body.jobs).toEqual([])
      })
    })

    describe("Permission boundaries", () => {
      it("should allow all roles to view affected jobs", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        const viewerUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, viewerUser.id, "Viewer")

        MockJwtAuthGuard.setUser(userToDto(viewerUser))

        const response = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}/affected-jobs`)
          .expect(200)

        expect(response.body.totalCount).toBe(0)
      })

      it("should deny non-member access", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })
        const nonMember = await createUserFixture()

        MockJwtAuthGuard.setUser(userToDto(nonMember))
        MockPermissionsGuard.denyAll()

        await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups/${group.id}/affected-jobs`)
          .expect(403)
      })
    })
  })

  // ============================================================================
  // PATCH /organizations/:organizationId/job-question-groups/:groupId (Update)
  // ============================================================================
  describe("PATCH /organizations/:organizationId/job-question-groups/:groupId", () => {
    describe("Successful updates", () => {
      it("should update name only", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Original Name",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ name: "Updated Name" })
          .expect(200)

        expect(response.body.name).toBe("Updated Name")
      })

      it("should update description only", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          description: "Original description",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ description: "Updated description" })
          .expect(200)

        expect(response.body.description).toBe("Updated description")
      })

      it("should clear description by setting to null", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          description: "Has description",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ description: null })
          .expect(200)

        expect(response.body.description).toBeNull()
      })

      it("should replace questions array entirely", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({
            questions: [
              { type: "TEXT", label: "New Q1", required: true, order: 0 },
              { type: "TEXTAREA", label: "New Q2", required: false, order: 1 },
              { type: "TEXT", label: "New Q3", required: false, order: 2 },
            ],
          })
          .expect(200)

        expect(response.body.questions).toHaveLength(3)
        expect(response.body.questionCount).toBe(3)
      })

      it("should allow ADMIN to update", async () => {
        const org = await createOrganizationFixture()
        const adminUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, adminUser.id, "Admin")
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(adminUser))

        const response = await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ name: "Admin Updated" })
          .expect(200)

        expect(response.body.name).toBe("Admin Updated")
      })
    })

    describe("Permission boundaries", () => {
      it("should reject update by MEMBER", async () => {
        const org = await createOrganizationFixture()
        const memberUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, memberUser.id, "Recruiter")
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(memberUser))
        MockPermissionsGuard.denyPermission("manage", "JobPosting")

        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ name: "Should Fail" })
          .expect(403)
      })

      it("should reject update by VIEWER", async () => {
        const org = await createOrganizationFixture()
        const viewerUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, viewerUser.id, "Viewer")
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(viewerUser))
        MockPermissionsGuard.denyPermission("manage", "JobPosting")

        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ name: "Should Fail" })
          .expect(403)
      })
    })

    describe("Validation", () => {
      it("should reject duplicate name", async () => {
        const org = await createOrganizationFixture()
        await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Existing Name",
        })
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Original Name",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ name: "Existing Name" })
          .expect(400)
      })

      it("should allow keeping same name", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          name: "Keep This Name",
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .send({ name: "Keep This Name", description: "Updated desc" })
          .expect(200)

        expect(response.body.name).toBe("Keep This Name")
        expect(response.body.description).toBe("Updated desc")
      })
    })

    describe("Error cases", () => {
      it("should return 404 for non-existent group", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-question-groups/non-existent-id`)
          .send({ name: "Should Fail" })
          .expect(404)
      })

      it("should return 403 for group from different org", async () => {
        const org1 = await createOrganizationFixture()
        const org2 = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org1.id,
          createdById: org1.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org2.owner))

        await request(app.getHttpServer())
          .patch(`/organizations/${org2.id}/job-question-groups/${group.id}`)
          .send({ name: "Should Fail" })
          .expect(403)
      })
    })
  })

  // ============================================================================
  // DELETE /organizations/:organizationId/job-question-groups/:groupId
  // ============================================================================
  describe("DELETE /organizations/:organizationId/job-question-groups/:groupId", () => {
    describe("Successful deletion", () => {
      it("should soft-delete the group", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        const response = await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(200)

        expect(response.body.success).toBe(true)

        // Verify soft-deleted in database
        const deletedGroup = await prisma.jobQuestionGroup.findUnique({
          where: { id: group.id },
        })
        expect(deletedGroup!.deletedAt).not.toBeNull()
      })

      it("should no longer appear in listings after delete", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(200)

        const listResponse = await request(app.getHttpServer())
          .get(`/organizations/${org.id}/job-question-groups`)
          .expect(200)

        expect(listResponse.body.data).toEqual([])
      })

      it("should allow ADMIN to delete", async () => {
        const org = await createOrganizationFixture()
        const adminUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, adminUser.id, "Admin")
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(adminUser))

        const response = await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(200)

        expect(response.body.success).toBe(true)
      })
    })

    describe("Permission boundaries", () => {
      it("should reject delete by MEMBER", async () => {
        const org = await createOrganizationFixture()
        const memberUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, memberUser.id, "Recruiter")
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(memberUser))
        MockPermissionsGuard.denyPermission("manage", "JobPosting")

        await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(403)
      })

      it("should reject delete by VIEWER", async () => {
        const org = await createOrganizationFixture()
        const viewerUser = await createUserFixture()
        await addOrganizationMemberFixture(org.id, viewerUser.id, "Viewer")
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(viewerUser))
        MockPermissionsGuard.denyPermission("manage", "JobPosting")

        await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(403)
      })
    })

    describe("Error cases", () => {
      it("should return 404 for non-existent group", async () => {
        const org = await createOrganizationFixture()
        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/non-existent-id`)
          .expect(404)
      })

      it("should return 403 for group from different org", async () => {
        const org1 = await createOrganizationFixture()
        const org2 = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org1.id,
          createdById: org1.ownerId,
        })

        MockJwtAuthGuard.setUser(userToDto(org2.owner))

        await request(app.getHttpServer())
          .delete(`/organizations/${org2.id}/job-question-groups/${group.id}`)
          .expect(403)
      })

      it("should return 404 for already deleted group", async () => {
        const org = await createOrganizationFixture()
        const group = await createJobQuestionGroupFixture({
          organizationId: org.id,
          createdById: org.ownerId,
        })

        // Soft delete first
        await prisma.jobQuestionGroup.update({
          where: { id: group.id },
          data: { deletedAt: new Date() },
        })

        MockJwtAuthGuard.setUser(userToDto(org.owner))

        await request(app.getHttpServer())
          .delete(`/organizations/${org.id}/job-question-groups/${group.id}`)
          .expect(404)
      })
    })
  })
})
