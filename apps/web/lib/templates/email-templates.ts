/**
 * Email Templates Data
 *
 * Pre-built email templates to help users create professional emails quickly.
 * Each template provides human-written content with variable placeholders.
 */

import { TemplateCategory, TemplateStatus } from "@/types/email-template"
import type {
  EmailTemplatePickerCategory,
  EmailTemplatePickerTemplate,
} from "@/types/email-template-picker"

/**
 * Template category IDs for filtering.
 * Names and descriptions are internationalized via translations:
 * - emailTemplates.picker.categories.[id].name
 * - emailTemplates.picker.categories.[id].description
 */
export const EMAIL_TEMPLATE_CATEGORY_IDS = [
  "all",
  "welcome",
  "confirmation",
  "interview",
  "follow_up",
  "reminder",
  "rejection",
] as const

export type EmailTemplateCategoryId = (typeof EMAIL_TEMPLATE_CATEGORY_IDS)[number]

/**
 * All email templates
 */
export const EMAIL_TEMPLATES: EmailTemplatePickerTemplate[] = [
  // ============ WELCOME ============
  {
    id: "application-received",
    category: "welcome",
    name: "Application Received",
    description: "Sent when an applicant submits their application",
    icon: "SendIcon",
    previewSubject: "Thank you for applying to {{journeyTitle}}",
    content: {
      name: "Application Received",
      subject: "Thank you for applying to {{journeyTitle}} at {{organizationName}}",
      body: `<p>Hi {{applicantName}},</p>

<p>Thanks so much for applying to the {{journeyTitle}} position at {{organizationName}}. We're excited to learn more about you!</p>

<p>We've received your application and our team is currently reviewing it. We'll be in touch soon with next steps.</p>

<p>In the meantime, feel free to reach out if you have any questions.</p>

<p>Best,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.WELCOME,
      status: TemplateStatus.PUBLISHED,
      description: "Sent when an applicant submits their application",
    },
  },

  // ============ CONFIRMATION ============
  {
    id: "application-confirmed",
    category: "confirmation",
    name: "Application Confirmed",
    description: "Confirms receipt of application with next steps",
    icon: "MailIcon",
    previewSubject: "Your application for {{journeyTitle}} is confirmed",
    content: {
      name: "Application Confirmed",
      subject: "Your application for {{journeyTitle}} is confirmed",
      body: `<p>Hi {{applicantName}},</p>

<p>Just a quick note to confirm we've received your application for {{journeyTitle}} in our {{journeyDepartment}} team.</p>

<p>Here's what happens next:</p>
<ul>
  <li>Our hiring team will review your application</li>
  <li>If there's a good fit, we'll reach out to schedule a conversation</li>
  <li>You can expect to hear from us within the next week or two</li>
</ul>

<p>Thanks for your interest in joining {{organizationName}}!</p>

<p>Cheers,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.CONFIRMATION,
      status: TemplateStatus.PUBLISHED,
      description: "Confirms receipt of application with next steps",
    },
  },

  // ============ INTERVIEW INVITATION ============
  {
    id: "interview-invitation",
    category: "interview",
    name: "Interview Invitation",
    description: "Invite candidates to schedule an interview",
    icon: "ClockIcon",
    previewSubject: "We'd love to chat about the {{journeyTitle}} role",
    content: {
      name: "Interview Invitation",
      subject: "We'd love to chat about the {{journeyTitle}} role",
      body: `<p>Hi {{applicantName}},</p>

<p>Great news! After reviewing your application for {{journeyTitle}}, we'd love to learn more about you.</p>

<p>We'd like to schedule a conversation to discuss the role and get to know you better. Please let us know your availability over the next week or two.</p>

<p>The position is based in {{journeyLocation}} and is part of our {{journeyDepartment}} team.</p>

<p>Looking forward to connecting!</p>

<p>Best,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.INTERVIEW_INVITATION,
      status: TemplateStatus.PUBLISHED,
      description: "Invite candidates to schedule an interview",
    },
  },

  // ============ FOLLOW-UP ============
  {
    id: "application-follow-up",
    category: "follow_up",
    name: "Application Follow-up",
    description: "Follow up with candidates during the review process",
    icon: "CheckIcon",
    previewSubject: "Following up on your {{journeyTitle}} application",
    content: {
      name: "Application Follow-up",
      subject: "Following up on your {{journeyTitle}} application",
      body: `<p>Hi {{applicantName}},</p>

<p>Hope you're doing well! I wanted to follow up on your application for the {{journeyTitle}} position.</p>

<p>We're still working through our review process, and I wanted to let you know we haven't forgotten about you. These things sometimes take a bit longer than expected, but we appreciate your patience.</p>

<p>We'll be in touch soon with an update.</p>

<p>Thanks for your continued interest in {{organizationName}}!</p>

<p>Best,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.FOLLOW_UP,
      status: TemplateStatus.PUBLISHED,
      description: "Follow up with candidates during the review process",
    },
  },

  // ============ REMINDER ============
  {
    id: "friendly-reminder",
    category: "reminder",
    name: "Friendly Reminder",
    description: "Remind candidates about pending items or deadlines",
    icon: "BellIcon",
    previewSubject: "Reminder: {{journeyTitle}} application at {{organizationName}}",
    content: {
      name: "Friendly Reminder",
      subject: "Reminder: {{journeyTitle}} application at {{organizationName}}",
      body: `<p>Hi {{applicantName}},</p>

<p>Just a friendly reminder about your application for the {{journeyTitle}} position at {{organizationName}}.</p>

<p>If you have any documents to submit or information to provide, please send them our way when you get a chance.</p>

<p>Let us know if you have any questions!</p>

<p>Thanks,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.REMINDER,
      status: TemplateStatus.PUBLISHED,
      description: "Remind candidates about pending items or deadlines",
    },
  },

  // ============ REJECTION ============
  {
    id: "application-update",
    category: "rejection",
    name: "Application Update",
    description: "Respectfully inform candidates they weren't selected",
    icon: "EditIcon",
    previewSubject: "Update on your {{journeyTitle}} application",
    content: {
      name: "Application Update",
      subject: "Update on your {{journeyTitle}} application",
      body: `<p>Hi {{applicantName}},</p>

<p>Thank you again for your interest in the {{journeyTitle}} position at {{organizationName}} and for taking the time to apply.</p>

<p>After careful consideration, we've decided to move forward with other candidates whose experience more closely matches what we're looking for right now.</p>

<p>This wasn't an easy decision—we received many strong applications. We genuinely appreciate your interest in joining our team, and we encourage you to keep an eye on our careers page for future opportunities that might be a better fit.</p>

<p>We wish you all the best in your job search!</p>

<p>Warm regards,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.REJECTION,
      status: TemplateStatus.PUBLISHED,
      description: "Respectfully inform candidates they weren't selected",
    },
  },
]

/**
 * Get templates filtered by category
 */
export function getEmailTemplatesByCategory(
  category: EmailTemplatePickerCategory | "all"
): EmailTemplatePickerTemplate[] {
  if (category === "all") return EMAIL_TEMPLATES
  return EMAIL_TEMPLATES.filter((t) => t.category === category)
}

/**
 * Get a single template by ID
 */
export function getEmailTemplateById(id: string): EmailTemplatePickerTemplate | undefined {
  return EMAIL_TEMPLATES.find((t) => t.id === id)
}
