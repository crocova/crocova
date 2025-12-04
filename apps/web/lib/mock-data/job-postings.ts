import type {
  CustomFieldType,
  JourneyStatus,
  JourneyWithDetailsDto,
  PreviewLayout,
} from "@crocova/types"

export const mockJobPostings: JourneyWithDetailsDto[] = [
  {
    id: "job-posting-1",
    title: "Senior Software Engineer",
    description: `
      <h2>About the Role</h2>
      <p>We're looking for a <strong>Senior Software Engineer</strong> to join our growing engineering team. You'll work on challenging problems and help shape the future of our platform.</p>
      <h3>Responsibilities</h3>
      <ul>
        <li>Design and implement scalable backend services</li>
        <li>Collaborate with cross-functional teams</li>
        <li>Mentor junior engineers</li>
        <li>Participate in code reviews and architectural discussions</li>
      </ul>
      <h3>Requirements</h3>
      <ul>
        <li>5+ years of experience with TypeScript/JavaScript</li>
        <li>Experience with React and Node.js</li>
        <li>Strong understanding of system design principles</li>
        <li>Excellent communication skills</li>
      </ul>
    `,
    internalNotes: `
      <p><strong>Hiring Priority:</strong> High - Q1 goal</p>
      <p><strong>Budget:</strong> $150k - $180k base + equity</p>
      <p><strong>Preferred backgrounds:</strong></p>
      <ul>
        <li>Previous startup experience</li>
        <li>Candidates from top tech companies (FAANG)</li>
        <li>Open source contributors</li>
      </ul>
    `,
    status: "PUBLISHED" as JourneyStatus,
    department: "Engineering",
    location: "Remote (US)",
    fixedFields: {
      name: { enabled: true, required: true },
      email: { enabled: true, required: true },
      cv: { enabled: true, required: true },
      phone: { enabled: false, required: false },
    },
    fixedFieldsOrder: ["name", "email", "cv", "phone"],
    previewLayout: "classic" as PreviewLayout,
    fastTrack: false,
    customFields: [
      {
        id: "field-1",
        type: "TEXT" as CustomFieldType,
        label: "LinkedIn Profile",
        placeholder: "https://linkedin.com/in/...",
        required: false,
        order: 0,
      },
      {
        id: "field-2",
        type: "DROPDOWN" as CustomFieldType,
        label: "Years of Experience",
        required: true,
        order: 1,
        options: [
          { id: "opt-1", label: "0-2 years", value: "0-2", order: 0 },
          { id: "opt-2", label: "3-5 years", value: "3-5", order: 1 },
          { id: "opt-3", label: "5-10 years", value: "5-10", order: 2 },
          { id: "opt-4", label: "10+ years", value: "10+", order: 3 },
        ],
      },
      {
        id: "field-3",
        type: "RADIO" as CustomFieldType,
        label: "Work Authorization",
        required: true,
        order: 2,
        options: [
          { id: "opt-5", label: "Authorized to work in the US", value: "authorized", order: 0 },
          { id: "opt-6", label: "Require sponsorship", value: "sponsorship", order: 1 },
        ],
      },
      {
        id: "field-4",
        type: "TEXTAREA" as CustomFieldType,
        label: "Why do you want to join us?",
        placeholder: "Tell us about your motivation and what excites you about this role...",
        required: true,
        order: 3,
      },
    ],
    organizationId: "org-1",
    createdById: "user-1",
    createdAt: "2025-01-15T10:00:00Z",
    updatedAt: "2025-01-20T14:30:00Z",
    createdBy: {
      id: "user-1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
    },
    applicantCount: 45,
  },
  {
    id: "job-posting-2",
    title: "Product Designer",
    description: `
      <h2>About the Role</h2>
      <p>Join our design team as a <strong>Product Designer</strong> and help create beautiful, intuitive experiences for our users.</p>
      <h3>What you'll do</h3>
      <ul>
        <li>Lead end-to-end design for new features</li>
        <li>Conduct user research and usability testing</li>
        <li>Create wireframes, prototypes, and high-fidelity designs</li>
        <li>Collaborate closely with engineers and product managers</li>
      </ul>
    `,
    internalNotes: `
      <p><strong>Note:</strong> Looking for someone with B2B SaaS experience.</p>
      <p>Bonus: Experience with design systems.</p>
    `,
    status: "PUBLISHED" as JourneyStatus,
    department: "Design",
    location: "San Francisco, CA",
    fixedFields: {
      name: { enabled: true, required: true },
      email: { enabled: true, required: true },
      cv: { enabled: true, required: true },
      phone: { enabled: true, required: true },
    },
    fixedFieldsOrder: ["name", "email", "cv", "phone"],
    previewLayout: "modern" as PreviewLayout,
    fastTrack: true,
    customFields: [
      {
        id: "field-5",
        type: "TEXT" as CustomFieldType,
        label: "Portfolio URL",
        placeholder: "https://...",
        required: true,
        order: 0,
      },
      {
        id: "field-6",
        type: "DROPDOWN" as CustomFieldType,
        label: "Primary Design Tool",
        required: true,
        order: 1,
        options: [
          { id: "opt-7", label: "Figma", value: "figma", order: 0 },
          { id: "opt-8", label: "Sketch", value: "sketch", order: 1 },
          { id: "opt-9", label: "Adobe XD", value: "xd", order: 2 },
          { id: "opt-10", label: "Other", value: "other", order: 3 },
        ],
      },
    ],
    organizationId: "org-1",
    createdById: "user-2",
    createdAt: "2025-01-18T09:00:00Z",
    updatedAt: "2025-01-25T11:00:00Z",
    createdBy: {
      id: "user-2",
      name: "Michael Chen",
      email: "michael@example.com",
    },
    applicantCount: 28,
  },
  {
    id: "job-posting-3",
    title: "Marketing Manager",
    description: `
      <h2>Marketing Manager</h2>
      <p>We're seeking an experienced <strong>Marketing Manager</strong> to drive our growth initiatives.</p>
      <h3>Key Responsibilities</h3>
      <ul>
        <li>Develop and execute marketing campaigns</li>
        <li>Manage social media and content strategy</li>
        <li>Analyze marketing metrics and optimize performance</li>
        <li>Collaborate with sales and product teams</li>
      </ul>
    `,
    status: "DRAFT" as JourneyStatus,
    department: "Marketing",
    location: "New York, NY",
    fixedFields: {
      name: { enabled: true, required: true },
      email: { enabled: true, required: true },
      cv: { enabled: true, required: true },
      phone: { enabled: false, required: false },
    },
    fixedFieldsOrder: ["name", "email", "cv", "phone"],
    fastTrack: false,
    customFields: [
      {
        id: "field-7",
        type: "TEXTAREA" as CustomFieldType,
        label: "Describe a successful marketing campaign you led",
        placeholder: "Share details about the campaign, your role, and the results...",
        required: true,
        order: 0,
      },
    ],
    organizationId: "org-1",
    createdById: "user-1",
    createdAt: "2025-01-28T14:00:00Z",
    updatedAt: "2025-01-28T14:00:00Z",
    createdBy: {
      id: "user-1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
    },
    applicantCount: 0,
  },
  {
    id: "job-posting-4",
    title: "Customer Success Manager",
    description: `
      <h2>Customer Success Manager</h2>
      <p>Help our customers succeed and grow with our platform.</p>
    `,
    status: "CLOSED" as JourneyStatus,
    department: "Customer Success",
    location: "Remote",
    fixedFields: {
      name: { enabled: true, required: true },
      email: { enabled: true, required: true },
      cv: { enabled: true, required: true },
      phone: { enabled: false, required: false },
    },
    fixedFieldsOrder: ["name", "email", "cv", "phone"],
    fastTrack: false,
    customFields: [],
    organizationId: "org-1",
    createdById: "user-2",
    createdAt: "2024-12-01T10:00:00Z",
    updatedAt: "2025-01-10T09:00:00Z",
    createdBy: {
      id: "user-2",
      name: "Michael Chen",
      email: "michael@example.com",
    },
    applicantCount: 67,
  },
]

// Helper function to get a single job posting by ID
export function getMockJobPostingById(id: string): JourneyWithDetailsDto | undefined {
  return mockJobPostings.find((j) => j.id === id)
}

// Helper function to filter job postings
export function filterMockJobPostings(
  status?: JourneyStatus | "ALL",
  search?: string
): JourneyWithDetailsDto[] {
  let filtered = [...mockJobPostings]

  if (status && status !== "ALL") {
    filtered = filtered.filter((j) => j.status === status)
  }

  if (search) {
    const searchLower = search.toLowerCase()
    filtered = filtered.filter(
      (j) =>
        j.title.toLowerCase().includes(searchLower) ||
        j.department?.toLowerCase().includes(searchLower) ||
        j.location?.toLowerCase().includes(searchLower)
    )
  }

  return filtered
}
