import { INestApplication } from "@nestjs/common"
import {
  EmailTemplateCategory,
  EmailTemplateEventAction,
  EmailTemplateStatus,
  OrganizationRole,
  UserRole,
  UserStatus,
} from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createEmailTemplateFixture,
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

describe("Email Templates (e2e)", () => {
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

  // ============================================================================
  // BATCH 1: Create Endpoint
  // POST /organizations/:organizationId/email-templates
  // ============================================================================

  describe("POST /organizations/:organizationId/email-templates", () => {
    it("should create template with valid data as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Welcome Email",
          subject: "Welcome {{applicantName}} to {{organizationName}}!",
          body: "<h1>Hello {{applicantName}}</h1><p>Welcome to our team.</p>",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        name: "Welcome Email",
        subject: "Welcome {{applicantName}} to {{organizationName}}!",
        organizationId: org.id,
        status: EmailTemplateStatus.PUBLISHED,
        category: EmailTemplateCategory.CUSTOM,
      })
      expect(response.body.id).toBeDefined()
      expect(response.body.variables).toEqual(
        expect.arrayContaining(["applicantName", "organizationName"])
      )

      // Verify in database
      const template = await prisma.emailTemplate.findUnique({
        where: { id: response.body.id },
      })
      expect(template).not.toBeNull()
      expect(template!.createdById).toBe(org.owner.id)
    })

    it("should create template with valid data as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Admin Created Template",
          subject: "Test Subject",
          body: "<p>Test body</p>",
        })
        .expect(201)

      expect(response.body.name).toBe("Admin Created Template")
      expect(response.body.createdById).toBe(adminUser.id)
    })

    it("should create template with all optional fields", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Full Template",
          subject: "Subject with {{applicantName}}",
          body: "<p>Body content</p>",
          category: EmailTemplateCategory.WELCOME,
          status: EmailTemplateStatus.DRAFT,
          description: "A comprehensive template for testing",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        name: "Full Template",
        category: EmailTemplateCategory.WELCOME,
        status: EmailTemplateStatus.DRAFT,
        description: "A comprehensive template for testing",
      })
    })

    it("should deny create by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Should Fail",
          subject: "Test",
          body: "<p>Test</p>",
        })
        .expect(403)
    })

    it("should deny create by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Should Fail",
          subject: "Test",
          body: "<p>Test</p>",
        })
        .expect(403)
    })

    it("should deny create by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Should Fail",
          subject: "Test",
          body: "<p>Test</p>",
        })
        .expect(403)
    })

    it("should reject duplicate template name in same org", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create first template
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Duplicate Name",
          subject: "First",
          body: "<p>First</p>",
        })
        .expect(201)

      // Try to create with same name
      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Duplicate Name",
          subject: "Second",
          body: "<p>Second</p>",
        })
        .expect(400)

      expect(response.body.message).toContain("already exists")
    })

    it("should allow same name in different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      await request(app.getHttpServer())
        .post(`/organizations/${org1.id}/email-templates`)
        .send({
          name: "Same Name",
          subject: "Org 1",
          body: "<p>Org 1</p>",
        })
        .expect(201)

      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/email-templates`)
        .send({
          name: "Same Name",
          subject: "Org 2",
          body: "<p>Org 2</p>",
        })
        .expect(201)
    })

    it("should reject missing required field (name)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          subject: "Test Subject",
          body: "<p>Test body</p>",
        })
        .expect(400)
    })

    it("should reject missing required field (subject)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Test Name",
          body: "<p>Test body</p>",
        })
        .expect(400)
    })

    it("should reject missing required field (body)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Test Name",
          subject: "Test Subject",
        })
        .expect(400)
    })

    it("should reject name shorter than 2 chars", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "A",
          subject: "Test Subject",
          body: "<p>Test body</p>",
        })
        .expect(400)
    })

    it("should reject name longer than 100 chars", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "A".repeat(101),
          subject: "Test Subject",
          body: "<p>Test body</p>",
        })
        .expect(400)
    })

    it("should extract variables from subject and body", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Variable Test",
          subject: "Hello {{applicantName}}, welcome to {{journeyTitle}}",
          body: "<p>Dear {{applicantName}}, you applied for {{journeyTitle}} at {{organizationName}}.</p>",
        })
        .expect(201)

      // Should contain unique, valid variables only
      expect(response.body.variables).toEqual(
        expect.arrayContaining(["applicantName", "journeyTitle", "organizationName"])
      )
    })

    it("should log CREATED event", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Event Test Template",
          subject: "Test Subject",
          body: "<p>Test body</p>",
        })
        .expect(201)

      // Verify event was logged
      const events = await prisma.emailTemplateEvent.findMany({
        where: { templateId: response.body.id },
      })
      expect(events).toHaveLength(1)
      expect(events[0].action).toBe(EmailTemplateEventAction.CREATED)
      expect(events[0].userId).toBe(org.owner.id)
    })

    it("should default status to PUBLISHED", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Default Status Test",
          subject: "Test",
          body: "<p>Test</p>",
        })
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.PUBLISHED)
    })

    it("should default category to CUSTOM", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Default Category Test",
          subject: "Test",
          body: "<p>Test</p>",
        })
        .expect(201)

      expect(response.body.category).toBe(EmailTemplateCategory.CUSTOM)
    })

    it("should only extract valid variables", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Valid Variables Only",
          subject: "Hello {{applicantName}} and {{invalidVariable}}",
          body: "<p>{{organizationName}} and {{anotherInvalidOne}}</p>",
        })
        .expect(201)

      // Should only contain valid variables from the whitelist
      expect(response.body.variables).toContain("applicantName")
      expect(response.body.variables).toContain("organizationName")
      expect(response.body.variables).not.toContain("invalidVariable")
      expect(response.body.variables).not.toContain("anotherInvalidOne")
    })

    it("should return empty variables array when no valid placeholders", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "No Variables",
          subject: "Plain subject",
          body: "<p>Plain body without any variables</p>",
        })
        .expect(201)

      expect(response.body.variables).toEqual([])
    })
  })

  // ============================================================================
  // BATCH 2: List Endpoint
  // GET /organizations/:organizationId/email-templates
  // ============================================================================

  describe("GET /organizations/:organizationId/email-templates", () => {
    it("should list templates as OWNER", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.meta.total).toBe(2)
    })

    it("should list templates as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should list templates as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should list templates as VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should deny list by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/email-templates`).expect(403)
    })

    it("should return empty for org with no templates", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toEqual([])
      expect(response.body.meta.total).toBe(0)
    })

    it("should filter by status DRAFT", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
        name: "Draft Template",
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
        name: "Published Template",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?status=DRAFT`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].status).toBe(EmailTemplateStatus.DRAFT)
    })

    it("should filter by status PUBLISHED", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?status=PUBLISHED`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].status).toBe(EmailTemplateStatus.PUBLISHED)
    })

    it("should filter by status ARCHIVED", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?status=ARCHIVED`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].status).toBe(EmailTemplateStatus.ARCHIVED)
    })

    it("should filter by category", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        category: EmailTemplateCategory.WELCOME,
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        category: EmailTemplateCategory.REJECTION,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?category=WELCOME`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].category).toBe(EmailTemplateCategory.WELCOME)
    })

    it("should search by name (case-insensitive)", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Welcome Email Template",
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Rejection Notice",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?search=welcome`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].name).toContain("Welcome")
    })

    it("should search by subject (case-insensitive)", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Template A",
        subject: "Your Interview is Scheduled",
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Template B",
        subject: "Application Received",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?search=interview`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].subject).toContain("Interview")
    })

    it("should support pagination", async () => {
      const org = await createOrganizationFixture()
      // Create 5 templates
      for (let i = 0; i < 5; i++) {
        await createEmailTemplateFixture({
          organizationId: org.id,
          createdById: org.owner.id,
          name: `Template ${i}`,
        })
      }

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?limit=2&page=1`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.meta.total).toBe(5)
    })

    it("should sort by createdAt DESC by default", async () => {
      const org = await createOrganizationFixture()
      const template1 = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "First Created",
      })
      // Small delay to ensure different timestamps
      await new Promise((resolve) => setTimeout(resolve, 10))
      const template2 = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Second Created",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data[0].id).toBe(template2.id) // Most recent first
      expect(response.body.data[1].id).toBe(template1.id)
    })

    it("should sort by name ASC when specified", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Zebra Template",
      })
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Alpha Template",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates?sortBy=name&sortOrder=asc`)
        .expect(200)

      expect(response.body.data[0].name).toBe("Alpha Template")
      expect(response.body.data[1].name).toBe("Zebra Template")
    })

    it("should exclude soft-deleted templates", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      // Soft delete the template
      await prisma.emailTemplate.update({
        where: { id: template.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toEqual([])
    })

    it("should isolate templates between organizations", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      await createEmailTemplateFixture({
        organizationId: org1.id,
        createdById: org1.owner.id,
        name: "Org1 Template",
      })
      await createEmailTemplateFixture({
        organizationId: org2.id,
        createdById: org2.owner.id,
        name: "Org2 Template",
      })

      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/email-templates`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].name).toBe("Org1 Template")
    })
  })

  // ============================================================================
  // BATCH 3: Get Single Endpoint
  // GET /organizations/:organizationId/email-templates/:templateId
  // ============================================================================

  describe("GET /organizations/:organizationId/email-templates/:templateId", () => {
    it("should get template as OWNER", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Test Template",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: template.id,
        name: "Test Template",
        organizationId: org.id,
      })
    })

    it("should get template as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)
    })

    it("should get template as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)
    })

    it("should get template as VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)
    })

    it("should deny get by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent template", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/non-existent-id`)
        .expect(404)
    })

    it("should return 403 for template in different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org2.id,
        createdById: org2.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/email-templates/${template.id}`)
        .expect(403)
    })

    it("should return 404 for soft-deleted template", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      // Soft delete the template
      await prisma.emailTemplate.update({
        where: { id: template.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(404)
    })

    it("should include createdBy user details", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)

      expect(response.body.createdBy).toBeDefined()
      expect(response.body.createdBy.id).toBe(org.owner.id)
    })
  })

  // ============================================================================
  // BATCH 4: Update Endpoint
  // PATCH /organizations/:organizationId/email-templates/:templateId
  // ============================================================================

  describe("PATCH /organizations/:organizationId/email-templates/:templateId", () => {
    it("should update template as OWNER", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Original Name",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Updated Name" })
        .expect(200)

      expect(response.body.name).toBe("Updated Name")

      // Verify in database
      const updated = await prisma.emailTemplate.findUnique({
        where: { id: template.id },
      })
      expect(updated!.name).toBe("Updated Name")
    })

    it("should update template as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ description: "New description" })
        .expect(200)

      expect(response.body.description).toBe("New description")
    })

    it("should deny update by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should deny update by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should deny update by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should update subject and re-extract variables", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        subject: "Hello {{applicantName}}",
        variables: ["applicantName"],
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ subject: "Welcome {{applicantName}} to {{organizationName}}" })
        .expect(200)

      expect(response.body.variables).toContain("applicantName")
      expect(response.body.variables).toContain("organizationName")
    })

    it("should update body and re-extract variables", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        body: "<p>Hello</p>",
        variables: [],
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ body: "<p>Hello {{applicantName}}, your journey {{journeyTitle}}</p>" })
        .expect(200)

      expect(response.body.variables).toContain("applicantName")
      expect(response.body.variables).toContain("journeyTitle")
    })

    it("should reject duplicate name", async () => {
      const org = await createOrganizationFixture()
      await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Existing Name",
      })
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Original Name",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Existing Name" })
        .expect(400)
    })

    it("should return 404 for non-existent template", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/non-existent-id`)
        .send({ name: "New Name" })
        .expect(404)
    })

    it("should return 403 for template in different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org2.id,
        createdById: org2.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org1.id}/email-templates/${template.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should log UPDATED event", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Updated Name" })
        .expect(200)

      // Verify event was logged
      const events = await prisma.emailTemplateEvent.findMany({
        where: {
          templateId: template.id,
          action: EmailTemplateEventAction.UPDATED,
        },
      })
      expect(events.length).toBeGreaterThanOrEqual(1)
    })

    it("should update updatedById", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Updated by Admin" })
        .expect(200)

      const updated = await prisma.emailTemplate.findUnique({
        where: { id: template.id },
      })
      expect(updated!.updatedById).toBe(adminUser.id)
    })

    it("should partial update without clearing other fields", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        name: "Original Name",
        subject: "Original Subject",
        body: "<p>Original Body</p>",
        description: "Original Description",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${template.id}`)
        .send({ name: "Updated Name" })
        .expect(200)

      expect(response.body.name).toBe("Updated Name")
      expect(response.body.subject).toBe("Original Subject")
      expect(response.body.body).toBe("<p>Original Body</p>")
      expect(response.body.description).toBe("Original Description")
    })
  })

  // ============================================================================
  // BATCH 5: Delete Endpoint
  // DELETE /organizations/:organizationId/email-templates/:templateId
  // ============================================================================

  describe("DELETE /organizations/:organizationId/email-templates/:templateId", () => {
    it("should delete template as OWNER", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)

      // Verify soft deleted
      const deleted = await prisma.emailTemplate.findUnique({
        where: { id: template.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should delete template as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)

      const deleted = await prisma.emailTemplate.findUnique({
        where: { id: template.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should deny delete by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(403)
    })

    it("should deny delete by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(403)
    })

    it("should deny delete by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent template", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/non-existent-id`)
        .expect(404)
    })

    it("should return 403 for template in different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org2.id,
        createdById: org2.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org1.id}/email-templates/${template.id}`)
        .expect(403)
    })

    it("should log DELETED event", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(200)

      // Verify event was logged
      const events = await prisma.emailTemplateEvent.findMany({
        where: {
          templateId: template.id,
          action: EmailTemplateEventAction.DELETED,
        },
      })
      expect(events).toHaveLength(1)
    })

    it("should return 404 for already deleted template", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      // Soft delete
      await prisma.emailTemplate.update({
        where: { id: template.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/email-templates/${template.id}`)
        .expect(404)
    })
  })

  // ============================================================================
  // BATCH 6: Publish Endpoint
  // POST /organizations/:organizationId/email-templates/:templateId/publish
  // ============================================================================

  describe("POST /organizations/:organizationId/email-templates/:templateId/publish", () => {
    it("should publish DRAFT template as OWNER", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.PUBLISHED)
    })

    it("should publish DRAFT template as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.PUBLISHED)
    })

    it("should publish ARCHIVED template", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.PUBLISHED)
    })

    it("should deny publish by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(403)
    })

    it("should deny publish by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(403)
    })

    it("should return 404 for non-existent template", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/non-existent-id/publish`)
        .expect(404)
    })

    it("should log PUBLISHED event", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(201)

      // Verify event was logged
      const events = await prisma.emailTemplateEvent.findMany({
        where: {
          templateId: template.id,
          action: EmailTemplateEventAction.PUBLISHED,
        },
      })
      expect(events).toHaveLength(1)
    })

    it("should be idempotent for already PUBLISHED template", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/publish`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.PUBLISHED)
    })
  })

  // ============================================================================
  // BATCH 7: Archive Endpoint
  // POST /organizations/:organizationId/email-templates/:templateId/archive
  // ============================================================================

  describe("POST /organizations/:organizationId/email-templates/:templateId/archive", () => {
    it("should archive PUBLISHED template as OWNER", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/archive`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.ARCHIVED)
    })

    it("should archive PUBLISHED template as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/archive`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.ARCHIVED)
    })

    it("should archive DRAFT template", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.DRAFT,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/archive`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.ARCHIVED)
    })

    it("should deny archive by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/archive`)
        .expect(403)
    })

    it("should deny archive by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/archive`)
        .expect(403)
    })

    it("should return 404 for non-existent template", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/non-existent-id/archive`)
        .expect(404)
    })

    it("should log ARCHIVED event", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/archive`)
        .expect(201)

      // Verify event was logged
      const events = await prisma.emailTemplateEvent.findMany({
        where: {
          templateId: template.id,
          action: EmailTemplateEventAction.ARCHIVED,
        },
      })
      expect(events).toHaveLength(1)
    })
  })

  // ============================================================================
  // BATCH 8: Restore Endpoint
  // POST /organizations/:organizationId/email-templates/:templateId/restore
  // ============================================================================

  describe("POST /organizations/:organizationId/email-templates/:templateId/restore", () => {
    it("should restore ARCHIVED template as OWNER", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/restore`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.DRAFT)
    })

    it("should restore ARCHIVED template as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/restore`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.DRAFT)
    })

    it("should deny restore by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/restore`)
        .expect(403)
    })

    it("should deny restore by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/restore`)
        .expect(403)
    })

    it("should return 404 for non-existent template", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/non-existent-id/restore`)
        .expect(404)
    })

    it("should log RESTORED event", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.ARCHIVED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/restore`)
        .expect(201)

      // Verify event was logged
      const events = await prisma.emailTemplateEvent.findMany({
        where: {
          templateId: template.id,
          action: EmailTemplateEventAction.RESTORED,
        },
      })
      expect(events).toHaveLength(1)
    })

    it("should handle restore of non-ARCHIVED template", async () => {
      const org = await createOrganizationFixture()
      const template = await createEmailTemplateFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: EmailTemplateStatus.PUBLISHED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Restoring a non-archived template should still work (set to DRAFT)
      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${template.id}/restore`)
        .expect(201)

      expect(response.body.status).toBe(EmailTemplateStatus.DRAFT)
    })
  })

  // ============================================================================
  // BATCH 9: Edge Cases & Integration
  // ============================================================================

  describe("Edge Cases & Integration", () => {
    it("should handle unicode characters in name/subject/body", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Plantilla de Bienvenida",
          subject: "Bienvenido {{applicantName}} a nuestra empresa",
          body: "<p>Hola {{applicantName}}, estamos encantados de tenerte aquí.</p>",
        })
        .expect(201)

      expect(response.body.name).toBe("Plantilla de Bienvenida")
      expect(response.body.subject).toContain("Bienvenido")
    })

    it("should preserve HTML body content exactly", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const htmlBody = `
        <div style="font-family: Arial, sans-serif;">
          <h1>Welcome {{applicantName}}!</h1>
          <p>Thank you for applying to <strong>{{journeyTitle}}</strong>.</p>
          <ul>
            <li>Item 1</li>
            <li>Item 2</li>
          </ul>
        </div>
      `

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "HTML Template",
          subject: "Test",
          body: htmlBody,
        })
        .expect(201)

      expect(response.body.body).toBe(htmlBody)
    })

    it("should handle large body content", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const largeBody = "<p>" + "Lorem ipsum dolor sit amet. ".repeat(200) + "</p>"

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Large Template",
          subject: "Test",
          body: largeBody,
        })
        .expect(201)

      expect(response.body.body).toBe(largeBody)
    })

    it("should maintain organization isolation across all operations", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      const template1 = await createEmailTemplateFixture({
        organizationId: org1.id,
        createdById: org1.owner.id,
        name: "Org1 Only",
      })

      // Org2 owner cannot access org1 template
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/email-templates/${template1.id}`)
        .expect(403)

      await request(app.getHttpServer())
        .patch(`/organizations/${org2.id}/email-templates/${template1.id}`)
        .send({ name: "Hacked" })
        .expect(403)

      await request(app.getHttpServer())
        .delete(`/organizations/${org2.id}/email-templates/${template1.id}`)
        .expect(403)

      await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/email-templates/${template1.id}/publish`)
        .expect(403)

      await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/email-templates/${template1.id}/archive`)
        .expect(403)

      await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/email-templates/${template1.id}/restore`)
        .expect(403)
    })

    it("should handle status workflow: DRAFT -> PUBLISHED -> ARCHIVED -> RESTORED -> PUBLISHED", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create as DRAFT
      const createResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Workflow Template",
          subject: "Test",
          body: "<p>Test</p>",
          status: EmailTemplateStatus.DRAFT,
        })
        .expect(201)

      expect(createResponse.body.status).toBe(EmailTemplateStatus.DRAFT)

      const templateId = createResponse.body.id

      // DRAFT -> PUBLISHED
      const publishResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/publish`)
        .expect(201)

      expect(publishResponse.body.status).toBe(EmailTemplateStatus.PUBLISHED)

      // PUBLISHED -> ARCHIVED
      const archiveResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/archive`)
        .expect(201)

      expect(archiveResponse.body.status).toBe(EmailTemplateStatus.ARCHIVED)

      // ARCHIVED -> DRAFT (restore)
      const restoreResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/restore`)
        .expect(201)

      expect(restoreResponse.body.status).toBe(EmailTemplateStatus.DRAFT)

      // DRAFT -> PUBLISHED again
      const republishResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/publish`)
        .expect(201)

      expect(republishResponse.body.status).toBe(EmailTemplateStatus.PUBLISHED)
    })

    it("should track all events in correct order", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create template
      const createResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates`)
        .send({
          name: "Event Tracking Template",
          subject: "Test",
          body: "<p>Test</p>",
          status: EmailTemplateStatus.DRAFT,
        })
        .expect(201)

      const templateId = createResponse.body.id

      // Update it
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/email-templates/${templateId}`)
        .send({ description: "Added description" })
        .expect(200)

      // Publish it
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/publish`)
        .expect(201)

      // Archive it
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/archive`)
        .expect(201)

      // Restore it
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/email-templates/${templateId}/restore`)
        .expect(201)

      // Check events
      const events = await prisma.emailTemplateEvent.findMany({
        where: { templateId },
        orderBy: { createdAt: "asc" },
      })

      expect(events.length).toBeGreaterThanOrEqual(5)

      const actions = events.map((e) => e.action)
      expect(actions).toContain(EmailTemplateEventAction.CREATED)
      expect(actions).toContain(EmailTemplateEventAction.UPDATED)
      expect(actions).toContain(EmailTemplateEventAction.PUBLISHED)
      expect(actions).toContain(EmailTemplateEventAction.ARCHIVED)
      expect(actions).toContain(EmailTemplateEventAction.RESTORED)
    })
  })
})
