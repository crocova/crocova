import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

/**
 * Mock Email Templates Data
 * Following the same pattern as journeys.ts
 */

export const mockEmailTemplates: EmailTemplateWithDetailsDto[] = [
  // Welcome Email Template
  {
    id: "template-1",
    organizationId: "org-1",
    name: "Welcome Email - Application Received",
    subject: "Welcome to {{organizationName}}!",
    body: `<h2>Welcome, {{applicantName}}!</h2>
<p>Thank you for applying to the <strong>{{journeyTitle}}</strong> position at {{organizationName}}.</p>
<p>We've received your application and our team will review it carefully. You can expect to hear back from us within 5-7 business days.</p>
<p>In the meantime, feel free to explore more about our company and team on our website.</p>
<p>Best regards,<br>The {{organizationName}} Talent Team</p>
<p style="font-size: 12px; color: #666; margin-top: 20px;">This email was sent on {{currentDate}}</p>`,
    category: TemplateCategory.WELCOME,
    status: TemplateStatus.PUBLISHED,
    description: "Automatically sent when an applicant submits their application",
    createdById: "user-1",
    createdAt: "2025-01-15T10:00:00Z",
    updatedAt: "2025-01-20T14:30:00Z",
    createdBy: {
      id: "user-1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
    },
    usageCount: 127,
    lastSentAt: "2025-12-02T08:15:00Z",
  },

  // Interview Invitation Template
  {
    id: "template-2",
    organizationId: "org-1",
    name: "Interview Invitation",
    subject: "Interview Invitation - {{journeyTitle}} at {{organizationName}}",
    body: `<h2>Hi {{applicantName}},</h2>
<p>Great news! We were impressed with your application and would like to invite you for an interview for the <strong>{{journeyTitle}}</strong> position.</p>
<h3>Position Details:</h3>
<ul>
  <li><strong>Position:</strong> {{journeyTitle}}</li>
  <li><strong>Department:</strong> {{journeyDepartment}}</li>
  <li><strong>Location:</strong> {{journeyLocation}}</li>
</ul>
<p>Please reply to this email with your availability for the upcoming week, and we'll schedule a time that works for both of us.</p>
<p>The interview will last approximately 45-60 minutes and will be conducted via video call.</p>
<p>Looking forward to speaking with you!</p>
<p>Best regards,<br>The {{organizationName}} Hiring Team</p>`,
    category: TemplateCategory.INTERVIEW_INVITATION,
    status: TemplateStatus.PUBLISHED,
    description: "Send to candidates selected for interviews",
    createdById: "user-1",
    createdAt: "2025-01-18T11:20:00Z",
    updatedAt: "2025-01-18T11:20:00Z",
    createdBy: {
      id: "user-1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
    },
    usageCount: 45,
    lastSentAt: "2025-12-01T15:30:00Z",
  },

  // Application Rejection Template
  {
    id: "template-3",
    organizationId: "org-1",
    name: "Application Status - Not Moving Forward",
    subject: "Update on your {{journeyTitle}} application",
    body: `<h2>Dear {{applicantName}},</h2>
<p>Thank you for taking the time to apply for the <strong>{{journeyTitle}}</strong> position at {{organizationName}} and for your interest in joining our team.</p>
<p>After careful consideration of your application and qualifications, we have decided to move forward with other candidates whose experience more closely aligns with our current needs for this particular role.</p>
<p>We were impressed by your background and encourage you to apply for future opportunities that match your skills and experience. We'll keep your application on file and reach out if a suitable position becomes available.</p>
<p>We wish you the best of luck in your job search and your future professional endeavors.</p>
<p>Best regards,<br>The {{organizationName}} Talent Team</p>`,
    category: TemplateCategory.REJECTION,
    status: TemplateStatus.PUBLISHED,
    description: "Polite rejection email for candidates not moving forward",
    createdById: "user-2",
    createdAt: "2025-01-20T09:45:00Z",
    updatedAt: "2025-01-25T16:10:00Z",
    createdBy: {
      id: "user-2",
      name: "Michael Chen",
      email: "michael@example.com",
    },
    usageCount: 82,
    lastSentAt: "2025-12-01T10:20:00Z",
  },

  // Follow-up Template (Draft)
  {
    id: "template-4",
    organizationId: "org-1",
    name: "Follow-up - Additional Information Needed",
    subject: "Additional information needed for your {{journeyTitle}} application",
    body: `<h2>Hi {{applicantName}},</h2>
<p>Thank you for your application to the <strong>{{journeyTitle}}</strong> position at {{organizationName}}.</p>
<p>We're interested in learning more about your background and would appreciate if you could provide us with some additional information:</p>
<ul>
  <li>Please share your portfolio or work samples (if applicable)</li>
  <li>Please confirm your availability to start</li>
  <li>Please provide 2-3 professional references</li>
</ul>
<p>You can reply directly to this email with the requested information at your earliest convenience.</p>
<p>If you have any questions, please don't hesitate to reach out.</p>
<p>Best regards,<br>{{organizationName}} Recruitment Team</p>
<p style="font-size: 12px; color: #666;">Contact: {{applicantEmail}}</p>`,
    category: TemplateCategory.FOLLOW_UP,
    status: TemplateStatus.DRAFT,
    description: "Request additional information from candidates",
    createdById: "user-1",
    createdAt: "2025-01-28T14:00:00Z",
    updatedAt: "2025-01-28T14:00:00Z",
    createdBy: {
      id: "user-1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
    },
    usageCount: 0,
    lastSentAt: null,
  },

  // Confirmation Template
  {
    id: "template-5",
    organizationId: "org-1",
    name: "Interview Confirmation",
    subject: "Interview Confirmed - {{journeyTitle}}",
    body: `<h2>Hi {{applicantName}},</h2>
<p>This email confirms your upcoming interview for the <strong>{{journeyTitle}}</strong> position at {{organizationName}}.</p>
<h3>Interview Details:</h3>
<ul>
  <li><strong>Date:</strong> [To be filled in manually]</li>
  <li><strong>Time:</strong> [To be filled in manually]</li>
  <li><strong>Duration:</strong> Approximately 45-60 minutes</li>
  <li><strong>Format:</strong> Video call (link will be sent separately)</li>
  <li><strong>Department:</strong> {{journeyDepartment}}</li>
</ul>
<p>Please confirm your attendance by replying to this email. If you need to reschedule, please let us know as soon as possible.</p>
<p>We're looking forward to meeting you!</p>
<p>Best regards,<br>The {{organizationName}} Team</p>`,
    category: TemplateCategory.CONFIRMATION,
    status: TemplateStatus.PUBLISHED,
    description: "Confirm scheduled interview with candidate",
    createdById: "user-2",
    createdAt: "2025-01-22T13:15:00Z",
    updatedAt: "2025-01-22T13:15:00Z",
    createdBy: {
      id: "user-2",
      name: "Michael Chen",
      email: "michael@example.com",
    },
    usageCount: 38,
    lastSentAt: "2025-11-30T11:45:00Z",
  },

  // Reminder Template (Archived)
  {
    id: "template-6",
    organizationId: "org-1",
    name: "Application Reminder - Old Version",
    subject: "Reminder: Complete your application",
    body: `<p>Hi {{applicantName}},</p>
<p>This is a friendly reminder to complete your application for {{journeyTitle}}.</p>
<p>Thanks!</p>`,
    category: TemplateCategory.REMINDER,
    status: TemplateStatus.ARCHIVED,
    description: "Old reminder template - replaced by newer version",
    createdById: "user-1",
    createdAt: "2024-12-10T10:00:00Z",
    updatedAt: "2025-01-15T10:00:00Z",
    createdBy: {
      id: "user-1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
    },
    usageCount: 15,
    lastSentAt: "2025-01-10T09:00:00Z",
  },
]

// ==============================================
// Helper Functions
// ==============================================

/**
 * Filter email templates by status, category, and search query
 */
export function filterMockEmailTemplates(
  status: TemplateStatus | "ALL",
  category: TemplateCategory | "ALL",
  search: string
): EmailTemplateWithDetailsDto[] {
  return mockEmailTemplates.filter((template) => {
    const matchesStatus = status === "ALL" || template.status === status
    const matchesCategory = category === "ALL" || template.category === category
    const matchesSearch =
      search === "" ||
      template.name.toLowerCase().includes(search.toLowerCase()) ||
      template.subject.toLowerCase().includes(search.toLowerCase()) ||
      (template.description?.toLowerCase().includes(search.toLowerCase()) ?? false)

    return matchesStatus && matchesCategory && matchesSearch
  })
}

/**
 * Get a single email template by ID
 */
export function getMockEmailTemplateById(id: string): EmailTemplateWithDetailsDto | undefined {
  return mockEmailTemplates.find((template) => template.id === id)
}

/**
 * Get email templates by status
 */
export function getMockEmailTemplatesByStatus(
  status: TemplateStatus
): EmailTemplateWithDetailsDto[] {
  return mockEmailTemplates.filter((template) => template.status === status)
}

/**
 * Get email templates by category
 */
export function getMockEmailTemplatesByCategory(
  category: TemplateCategory
): EmailTemplateWithDetailsDto[] {
  return mockEmailTemplates.filter((template) => template.category === category)
}

/**
 * Count templates by status
 */
export function countTemplatesByStatus(): Record<TemplateStatus | "ALL", number> {
  const counts = {
    ALL: mockEmailTemplates.length,
    [TemplateStatus.DRAFT]: 0,
    [TemplateStatus.PUBLISHED]: 0,
    [TemplateStatus.ARCHIVED]: 0,
  }

  mockEmailTemplates.forEach((template) => {
    counts[template.status]++
  })

  return counts
}
