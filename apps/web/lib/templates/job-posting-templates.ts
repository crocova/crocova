/**
 * Job Posting Templates Data
 *
 * Pre-built templates to help users create job postings quickly.
 * Each template provides a structured description with placeholders.
 */

import type {
  JobPostingTemplate,
  JobPostingTemplateCategory,
  TemplateCategory,
} from "@/types/job-posting-template"

/**
 * Template category definitions for filtering
 */
export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  {
    id: "all",
    name: "All",
    description: "View all templates",
  },
  {
    id: "tech",
    name: "Tech",
    description: "Software, engineering, and technical positions",
  },
  {
    id: "business",
    name: "Business",
    description: "Sales, marketing, and operations positions",
  },
  {
    id: "support",
    name: "Support",
    description: "Customer success and support positions",
  },
  {
    id: "general",
    name: "General",
    description: "Flexible templates for any role",
  },
]

/**
 * All job posting templates
 */
export const JOB_POSTING_TEMPLATES: JobPostingTemplate[] = [
  // ============ TECH ROLES ============
  {
    id: "software-engineer",
    category: "tech",
    name: "Software Engineer",
    description: "Full-stack, backend, or frontend developer roles",
    icon: "CodeIcon",
    previewSections: ["About the Role", "What You'll Do", "Tech Stack", "Requirements"],
    content: {
      description: `<h2>About the Role</h2>
<p>[Brief overview of the position and its impact on the company]</p>

<h2>What You'll Do</h2>
<ul>
<li>[Primary responsibility #1]</li>
<li>[Primary responsibility #2]</li>
<li>[Primary responsibility #3]</li>
<li>[Collaboration with other teams]</li>
</ul>

<h2>Tech Stack</h2>
<ul>
<li><strong>Languages:</strong> [e.g., TypeScript, Python, Go]</li>
<li><strong>Frameworks:</strong> [e.g., React, Node.js, Django]</li>
<li><strong>Infrastructure:</strong> [e.g., AWS, Docker, Kubernetes]</li>
<li><strong>Tools:</strong> [e.g., Git, CI/CD, monitoring]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Years of experience]</li>
<li>[Required technical skills]</li>
<li>[Soft skills]</li>
</ul>

<h2>Nice to Have</h2>
<ul>
<li>[Bonus skill #1]</li>
<li>[Bonus skill #2]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Compensation range]</li>
<li>[Health benefits]</li>
<li>[Work arrangement]</li>
<li>[Growth opportunities]</li>
</ul>`,
    },
  },
  {
    id: "product-manager",
    category: "tech",
    name: "Product Manager",
    description: "Technical product management positions",
    icon: "JourneyIcon",
    previewSections: ["The Opportunity", "Responsibilities", "Qualifications", "Benefits"],
    content: {
      description: `<h2>The Opportunity</h2>
<p>[Describe the product area and business impact]</p>

<h2>What You'll Own</h2>
<ul>
<li>[Product area #1]</li>
<li>[Product area #2]</li>
<li>[Stakeholder relationships]</li>
</ul>

<h2>Day-to-Day Responsibilities</h2>
<ul>
<li>[Roadmap planning and prioritization]</li>
<li>[Cross-functional collaboration]</li>
<li>[Data analysis and metrics]</li>
<li>[User research and feedback]</li>
</ul>

<h2>What You Bring</h2>
<ul>
<li>[Years of PM experience]</li>
<li>[Technical background requirements]</li>
<li>[Industry experience]</li>
<li>[Analytical skills]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Compensation]</li>
<li>[Equity/stock options]</li>
<li>[Professional development]</li>
</ul>`,
    },
  },
  {
    id: "devops-engineer",
    category: "tech",
    name: "DevOps / SRE",
    description: "Infrastructure, reliability, and platform roles",
    icon: "SettingsIcon",
    previewSections: ["Mission", "Core Responsibilities", "Tech Requirements", "Benefits"],
    content: {
      description: `<h2>Mission</h2>
<p>[Describe infrastructure goals and reliability targets]</p>

<h2>Core Responsibilities</h2>
<ul>
<li>[Infrastructure automation]</li>
<li>[Monitoring and alerting]</li>
<li>[Incident response and on-call]</li>
<li>[Security and compliance]</li>
</ul>

<h2>Technical Requirements</h2>
<ul>
<li><strong>Cloud:</strong> [AWS/GCP/Azure experience]</li>
<li><strong>Containers:</strong> [Docker, Kubernetes]</li>
<li><strong>IaC:</strong> [Terraform, Pulumi, Ansible]</li>
<li><strong>Scripting:</strong> [Python, Bash, Go]</li>
</ul>

<h2>What Success Looks Like</h2>
<ul>
<li>[Uptime and reliability metrics]</li>
<li>[Deployment frequency improvements]</li>
<li>[Team enablement and documentation]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[On-call compensation]</li>
<li>[Learning budget]</li>
<li>[Remote work policy]</li>
</ul>`,
    },
  },
  {
    id: "data-scientist",
    category: "tech",
    name: "Data Scientist / ML",
    description: "Data science, analytics, and machine learning roles",
    icon: "DashboardIcon",
    previewSections: ["About the Team", "Projects", "Skills Required", "Benefits"],
    content: {
      description: `<h2>About the Team</h2>
<p>[Describe the data/ML team and its mission]</p>

<h2>Projects You'll Work On</h2>
<ul>
<li>[ML/AI project #1]</li>
<li>[Data pipeline or analytics project]</li>
<li>[Research and experimentation]</li>
</ul>

<h2>Technical Skills</h2>
<ul>
<li><strong>Languages:</strong> [Python, SQL, R]</li>
<li><strong>ML Frameworks:</strong> [TensorFlow, PyTorch, scikit-learn]</li>
<li><strong>Data Tools:</strong> [Spark, Airflow, dbt]</li>
<li><strong>Statistics:</strong> [Experimental design, hypothesis testing]</li>
</ul>

<h2>Qualifications</h2>
<ul>
<li>[Degree requirements]</li>
<li>[Years of experience]</li>
<li>[Publication or research experience]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Conference and learning budget]</li>
<li>[GPU/compute resources]</li>
<li>[Research time allocation]</li>
</ul>`,
    },
  },

  // ============ BUSINESS ROLES ============
  {
    id: "sales-representative",
    category: "business",
    name: "Sales Representative",
    description: "Account executive and sales development roles",
    icon: "BriefcaseIcon",
    previewSections: ["The Role", "What You'll Do", "Requirements", "Compensation"],
    content: {
      description: `<h2>The Role</h2>
<p>[Describe the sales territory or segment]</p>

<h2>What You'll Do</h2>
<ul>
<li>[Prospecting and lead generation]</li>
<li>[Sales cycle management]</li>
<li>[Client relationship building]</li>
<li>[Quota attainment]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Years of sales experience]</li>
<li>[Industry knowledge]</li>
<li>[CRM proficiency]</li>
<li>[Communication skills]</li>
</ul>

<h2>Compensation</h2>
<ul>
<li>[Base salary range]</li>
<li>[Commission structure]</li>
<li>[OTE (On-target earnings)]</li>
<li>[Accelerators and bonuses]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Sales tools provided]</li>
<li>[Training and enablement]</li>
<li>[Career advancement]</li>
</ul>`,
    },
  },
  {
    id: "marketing-manager",
    category: "business",
    name: "Marketing Manager",
    description: "Brand, growth, and content marketing positions",
    icon: "MailIcon",
    previewSections: ["About the Role", "Responsibilities", "Qualifications", "Perks"],
    content: {
      description: `<h2>About the Role</h2>
<p>[Describe the marketing function and team]</p>

<h2>Responsibilities</h2>
<ul>
<li>[Campaign planning and execution]</li>
<li>[Content strategy]</li>
<li>[Performance analytics]</li>
<li>[Budget management]</li>
</ul>

<h2>Qualifications</h2>
<ul>
<li>[Years of marketing experience]</li>
<li>[Channel expertise (digital, content, brand)]</li>
<li>[Tool proficiency]</li>
<li>[Creative and analytical balance]</li>
</ul>

<h2>Nice to Have</h2>
<ul>
<li>[Industry experience]</li>
<li>[B2B or B2C specific experience]</li>
<li>[Agency or in-house background]</li>
</ul>

<h2>Perks</h2>
<ul>
<li>[Marketing budget to own]</li>
<li>[Creative freedom]</li>
<li>[Conference attendance]</li>
</ul>`,
    },
  },
  {
    id: "operations-manager",
    category: "business",
    name: "Operations Manager",
    description: "Operations, logistics, and process improvement",
    icon: "SettingsIcon",
    previewSections: ["Overview", "Key Responsibilities", "Requirements", "Benefits"],
    content: {
      description: `<h2>Overview</h2>
<p>[Describe the operations function and scope]</p>

<h2>Key Responsibilities</h2>
<ul>
<li>[Process optimization]</li>
<li>[Team management]</li>
<li>[Vendor relationships]</li>
<li>[Reporting and analytics]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Years of operations experience]</li>
<li>[Leadership experience]</li>
<li>[Systems and tools knowledge]</li>
<li>[Problem-solving abilities]</li>
</ul>

<h2>What Success Looks Like</h2>
<ul>
<li>[Efficiency improvements]</li>
<li>[Cost savings]</li>
<li>[Team development]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Compensation range]</li>
<li>[Professional development]</li>
<li>[Work-life balance]</li>
</ul>`,
    },
  },

  // ============ SUPPORT ROLES ============
  {
    id: "customer-success-manager",
    category: "support",
    name: "Customer Success Manager",
    description: "Client relationship and retention roles",
    icon: "UsersIcon",
    previewSections: ["The Opportunity", "Responsibilities", "Requirements", "Growth"],
    content: {
      description: `<h2>The Opportunity</h2>
<p>[Describe the customer success function and impact]</p>

<h2>Responsibilities</h2>
<ul>
<li>[Customer onboarding]</li>
<li>[Relationship management]</li>
<li>[Renewals and expansion]</li>
<li>[Product feedback collection]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Years of CS experience]</li>
<li>[Industry knowledge]</li>
<li>[Communication skills]</li>
<li>[Technical aptitude]</li>
</ul>

<h2>Metrics You'll Own</h2>
<ul>
<li>[NRR (Net Revenue Retention)]</li>
<li>[Customer health scores]</li>
<li>[NPS and satisfaction]</li>
</ul>

<h2>Growth Path</h2>
<ul>
<li>[Career progression]</li>
<li>[Leadership opportunities]</li>
<li>[Cross-functional exposure]</li>
</ul>`,
    },
  },
  {
    id: "support-specialist",
    category: "support",
    name: "Support Specialist",
    description: "Technical support and help desk positions",
    icon: "ShieldIcon",
    previewSections: ["About the Role", "Daily Tasks", "Requirements", "Benefits"],
    content: {
      description: `<h2>About the Role</h2>
<p>[Describe the support team and customer base]</p>

<h2>Daily Tasks</h2>
<ul>
<li>[Ticket management]</li>
<li>[Customer communication]</li>
<li>[Issue troubleshooting]</li>
<li>[Documentation updates]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Customer service experience]</li>
<li>[Technical troubleshooting skills]</li>
<li>[Communication abilities]</li>
<li>[Tool proficiency]</li>
</ul>

<h2>Schedule</h2>
<ul>
<li>[Working hours]</li>
<li>[Shift flexibility]</li>
<li>[Remote work policy]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Competitive salary]</li>
<li>[Training provided]</li>
<li>[Career advancement]</li>
</ul>`,
    },
  },

  // ============ GENERAL ROLES ============
  {
    id: "general-simple",
    category: "general",
    name: "Simple Template",
    description: "Minimal structure for quick postings",
    icon: "EditIcon",
    previewSections: ["About", "Responsibilities", "Requirements"],
    content: {
      description: `<h2>About the Role</h2>
<p>[Brief description of the position]</p>

<h2>Responsibilities</h2>
<ul>
<li>[Key responsibility #1]</li>
<li>[Key responsibility #2]</li>
<li>[Key responsibility #3]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Requirement #1]</li>
<li>[Requirement #2]</li>
<li>[Requirement #3]</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>[Benefit #1]</li>
<li>[Benefit #2]</li>
</ul>`,
    },
  },
  {
    id: "general-comprehensive",
    category: "general",
    name: "Comprehensive Template",
    description: "Full-featured template for detailed postings",
    icon: "ListIcon",
    previewSections: ["Company", "Role", "Requirements", "Benefits", "Process"],
    content: {
      description: `<h2>About Our Company</h2>
<p>[Company description and mission]</p>

<h2>About the Role</h2>
<p>[Detailed role description and impact]</p>

<h2>What You'll Do</h2>
<ul>
<li>[Responsibility #1]</li>
<li>[Responsibility #2]</li>
<li>[Responsibility #3]</li>
<li>[Responsibility #4]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Must-have #1]</li>
<li>[Must-have #2]</li>
<li>[Must-have #3]</li>
</ul>

<h2>Nice to Have</h2>
<ul>
<li>[Bonus qualification #1]</li>
<li>[Bonus qualification #2]</li>
</ul>

<h2>Benefits &amp; Perks</h2>
<ul>
<li>[Compensation]</li>
<li>[Health benefits]</li>
<li>[Time off]</li>
<li>[Professional development]</li>
<li>[Work environment]</li>
</ul>

<h2>Our Hiring Process</h2>
<ol>
<li>[Application review]</li>
<li>[Initial call]</li>
<li>[Technical/Skills assessment]</li>
<li>[Team interviews]</li>
<li>[Offer]</li>
</ol>

<h2>Equal Opportunity</h2>
<p>[EEO statement]</p>`,
    },
  },
  {
    id: "internship",
    category: "general",
    name: "Internship",
    description: "Entry-level and internship positions",
    icon: "TeamsIcon",
    previewSections: ["Program", "What You'll Learn", "Requirements", "Details"],
    content: {
      description: `<h2>Internship Program</h2>
<p>[Describe the internship program and its goals]</p>

<h2>What You'll Learn</h2>
<ul>
<li>[Skill area #1]</li>
<li>[Skill area #2]</li>
<li>[Mentorship opportunities]</li>
</ul>

<h2>Projects You Might Work On</h2>
<ul>
<li>[Example project #1]</li>
<li>[Example project #2]</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>[Education status]</li>
<li>[Relevant coursework]</li>
<li>[Skills or interests]</li>
</ul>

<h2>Program Details</h2>
<ul>
<li><strong>Duration:</strong> [X weeks/months]</li>
<li><strong>Location:</strong> [Office/Remote/Hybrid]</li>
<li><strong>Compensation:</strong> [Paid/stipend details]</li>
<li><strong>Start Date:</strong> [Timeframe]</li>
</ul>

<h2>How to Apply</h2>
<p>[Application instructions and what to include]</p>`,
    },
  },
]

/**
 * Get templates filtered by category
 */
export function getTemplatesByCategory(
  category: JobPostingTemplateCategory | "all"
): JobPostingTemplate[] {
  if (category === "all") return JOB_POSTING_TEMPLATES
  return JOB_POSTING_TEMPLATES.filter((t) => t.category === category)
}

/**
 * Get a single template by ID
 */
export function getTemplateById(id: string): JobPostingTemplate | undefined {
  return JOB_POSTING_TEMPLATES.find((t) => t.id === id)
}
