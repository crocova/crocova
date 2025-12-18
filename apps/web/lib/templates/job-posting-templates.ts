/**
 * Job Posting Templates Data
 *
 * Pre-built templates to help users create job postings quickly.
 * Each template provides a structured description with placeholders.
 */

import type { JobPostingTemplate, JobPostingTemplateCategory } from "@/types/job-posting-template"

/**
 * Template category IDs for filtering.
 * Names and descriptions are internationalized via translations:
 * - jobPostings.templates.categories.[id].name
 * - jobPostings.templates.categories.[id].description
 */
export const TEMPLATE_CATEGORY_IDS = ["all", "tech", "business", "support", "general"] as const

export type TemplateCategoryId = (typeof TEMPLATE_CATEGORY_IDS)[number]

/**
 * English job posting templates
 */
export const JOB_POSTING_TEMPLATES_EN: JobPostingTemplate[] = [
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
 * Spanish job posting templates
 */
export const JOB_POSTING_TEMPLATES_ES: JobPostingTemplate[] = [
  // ============ TECH ROLES ============
  {
    id: "software-engineer",
    category: "tech",
    name: "Ingeniero de Software",
    description: "Roles de desarrollador full-stack, backend o frontend",
    icon: "CodeIcon",
    previewSections: ["Sobre el Puesto", "Lo que Harás", "Stack Tecnológico", "Requisitos"],
    content: {
      description: `<h2>Sobre el Puesto</h2>
<p>[Breve descripción del puesto y su impacto en la empresa]</p>

<h2>Lo que Harás</h2>
<ul>
<li>[Responsabilidad principal #1]</li>
<li>[Responsabilidad principal #2]</li>
<li>[Responsabilidad principal #3]</li>
<li>[Colaboración con otros equipos]</li>
</ul>

<h2>Stack Tecnológico</h2>
<ul>
<li><strong>Lenguajes:</strong> [ej., TypeScript, Python, Go]</li>
<li><strong>Frameworks:</strong> [ej., React, Node.js, Django]</li>
<li><strong>Infraestructura:</strong> [ej., AWS, Docker, Kubernetes]</li>
<li><strong>Herramientas:</strong> [ej., Git, CI/CD, monitoreo]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Años de experiencia]</li>
<li>[Habilidades técnicas requeridas]</li>
<li>[Habilidades blandas]</li>
</ul>

<h2>Deseable</h2>
<ul>
<li>[Habilidad adicional #1]</li>
<li>[Habilidad adicional #2]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Rango de compensación]</li>
<li>[Beneficios de salud]</li>
<li>[Modalidad de trabajo]</li>
<li>[Oportunidades de crecimiento]</li>
</ul>`,
    },
  },
  {
    id: "product-manager",
    category: "tech",
    name: "Product Manager",
    description: "Posiciones de gestión de producto técnico",
    icon: "JourneyIcon",
    previewSections: ["La Oportunidad", "Responsabilidades", "Requisitos", "Beneficios"],
    content: {
      description: `<h2>La Oportunidad</h2>
<p>[Describe el área de producto e impacto en el negocio]</p>

<h2>Lo que Liderarás</h2>
<ul>
<li>[Área de producto #1]</li>
<li>[Área de producto #2]</li>
<li>[Relaciones con stakeholders]</li>
</ul>

<h2>Responsabilidades Diarias</h2>
<ul>
<li>[Planificación y priorización del roadmap]</li>
<li>[Colaboración cross-funcional]</li>
<li>[Análisis de datos y métricas]</li>
<li>[Investigación y feedback de usuarios]</li>
</ul>

<h2>Lo que Aportas</h2>
<ul>
<li>[Años de experiencia como PM]</li>
<li>[Requisitos de background técnico]</li>
<li>[Experiencia en la industria]</li>
<li>[Habilidades analíticas]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Compensación]</li>
<li>[Equity/opciones sobre acciones]</li>
<li>[Desarrollo profesional]</li>
</ul>`,
    },
  },
  {
    id: "devops-engineer",
    category: "tech",
    name: "DevOps / SRE",
    description: "Roles de infraestructura, confiabilidad y plataforma",
    icon: "SettingsIcon",
    previewSections: ["Misión", "Responsabilidades", "Requisitos Técnicos", "Beneficios"],
    content: {
      description: `<h2>Misión</h2>
<p>[Describe los objetivos de infraestructura y metas de confiabilidad]</p>

<h2>Responsabilidades Principales</h2>
<ul>
<li>[Automatización de infraestructura]</li>
<li>[Monitoreo y alertas]</li>
<li>[Respuesta a incidentes y guardias]</li>
<li>[Seguridad y cumplimiento]</li>
</ul>

<h2>Requisitos Técnicos</h2>
<ul>
<li><strong>Cloud:</strong> [Experiencia en AWS/GCP/Azure]</li>
<li><strong>Contenedores:</strong> [Docker, Kubernetes]</li>
<li><strong>IaC:</strong> [Terraform, Pulumi, Ansible]</li>
<li><strong>Scripting:</strong> [Python, Bash, Go]</li>
</ul>

<h2>Cómo se Ve el Éxito</h2>
<ul>
<li>[Métricas de uptime y confiabilidad]</li>
<li>[Mejoras en frecuencia de despliegue]</li>
<li>[Habilitación del equipo y documentación]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Compensación por guardias]</li>
<li>[Presupuesto de aprendizaje]</li>
<li>[Política de trabajo remoto]</li>
</ul>`,
    },
  },
  {
    id: "data-scientist",
    category: "tech",
    name: "Científico de Datos / ML",
    description: "Roles de ciencia de datos, analytics y machine learning",
    icon: "DashboardIcon",
    previewSections: ["Sobre el Equipo", "Proyectos", "Habilidades Requeridas", "Beneficios"],
    content: {
      description: `<h2>Sobre el Equipo</h2>
<p>[Describe el equipo de datos/ML y su misión]</p>

<h2>Proyectos en los que Trabajarás</h2>
<ul>
<li>[Proyecto de ML/AI #1]</li>
<li>[Proyecto de pipeline de datos o analytics]</li>
<li>[Investigación y experimentación]</li>
</ul>

<h2>Habilidades Técnicas</h2>
<ul>
<li><strong>Lenguajes:</strong> [Python, SQL, R]</li>
<li><strong>Frameworks de ML:</strong> [TensorFlow, PyTorch, scikit-learn]</li>
<li><strong>Herramientas de Datos:</strong> [Spark, Airflow, dbt]</li>
<li><strong>Estadística:</strong> [Diseño experimental, prueba de hipótesis]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Requisitos de título]</li>
<li>[Años de experiencia]</li>
<li>[Experiencia en publicaciones o investigación]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Presupuesto para conferencias y aprendizaje]</li>
<li>[Recursos de GPU/cómputo]</li>
<li>[Tiempo asignado para investigación]</li>
</ul>`,
    },
  },

  // ============ BUSINESS ROLES ============
  {
    id: "sales-representative",
    category: "business",
    name: "Representante de Ventas",
    description: "Roles de ejecutivo de cuentas y desarrollo de ventas",
    icon: "BriefcaseIcon",
    previewSections: ["El Puesto", "Lo que Harás", "Requisitos", "Compensación"],
    content: {
      description: `<h2>El Puesto</h2>
<p>[Describe el territorio o segmento de ventas]</p>

<h2>Lo que Harás</h2>
<ul>
<li>[Prospección y generación de leads]</li>
<li>[Gestión del ciclo de ventas]</li>
<li>[Construcción de relaciones con clientes]</li>
<li>[Cumplimiento de cuotas]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Años de experiencia en ventas]</li>
<li>[Conocimiento de la industria]</li>
<li>[Dominio de CRM]</li>
<li>[Habilidades de comunicación]</li>
</ul>

<h2>Compensación</h2>
<ul>
<li>[Rango de salario base]</li>
<li>[Estructura de comisiones]</li>
<li>[OTE (Ingresos objetivo)]</li>
<li>[Aceleradores y bonos]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Herramientas de ventas proporcionadas]</li>
<li>[Capacitación y habilitación]</li>
<li>[Avance profesional]</li>
</ul>`,
    },
  },
  {
    id: "marketing-manager",
    category: "business",
    name: "Gerente de Marketing",
    description: "Posiciones de marketing de marca, crecimiento y contenido",
    icon: "MailIcon",
    previewSections: ["Sobre el Puesto", "Responsabilidades", "Requisitos", "Beneficios"],
    content: {
      description: `<h2>Sobre el Puesto</h2>
<p>[Describe la función de marketing y el equipo]</p>

<h2>Responsabilidades</h2>
<ul>
<li>[Planificación y ejecución de campañas]</li>
<li>[Estrategia de contenido]</li>
<li>[Analytics de rendimiento]</li>
<li>[Gestión de presupuesto]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Años de experiencia en marketing]</li>
<li>[Experiencia en canales (digital, contenido, marca)]</li>
<li>[Dominio de herramientas]</li>
<li>[Balance creativo y analítico]</li>
</ul>

<h2>Deseable</h2>
<ul>
<li>[Experiencia en la industria]</li>
<li>[Experiencia específica B2B o B2C]</li>
<li>[Background en agencia o in-house]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Presupuesto de marketing a gestionar]</li>
<li>[Libertad creativa]</li>
<li>[Asistencia a conferencias]</li>
</ul>`,
    },
  },
  {
    id: "operations-manager",
    category: "business",
    name: "Gerente de Operaciones",
    description: "Operaciones, logística y mejora de procesos",
    icon: "SettingsIcon",
    previewSections: ["Resumen", "Responsabilidades Clave", "Requisitos", "Beneficios"],
    content: {
      description: `<h2>Resumen</h2>
<p>[Describe la función de operaciones y alcance]</p>

<h2>Responsabilidades Clave</h2>
<ul>
<li>[Optimización de procesos]</li>
<li>[Gestión de equipos]</li>
<li>[Relaciones con proveedores]</li>
<li>[Reportes y analytics]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Años de experiencia en operaciones]</li>
<li>[Experiencia en liderazgo]</li>
<li>[Conocimiento de sistemas y herramientas]</li>
<li>[Habilidades de resolución de problemas]</li>
</ul>

<h2>Cómo se Ve el Éxito</h2>
<ul>
<li>[Mejoras en eficiencia]</li>
<li>[Ahorros de costos]</li>
<li>[Desarrollo del equipo]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Rango de compensación]</li>
<li>[Desarrollo profesional]</li>
<li>[Balance vida-trabajo]</li>
</ul>`,
    },
  },

  // ============ SUPPORT ROLES ============
  {
    id: "customer-success-manager",
    category: "support",
    name: "Customer Success Manager",
    description: "Roles de relación y retención de clientes",
    icon: "UsersIcon",
    previewSections: ["La Oportunidad", "Responsabilidades", "Requisitos", "Crecimiento"],
    content: {
      description: `<h2>La Oportunidad</h2>
<p>[Describe la función de customer success e impacto]</p>

<h2>Responsabilidades</h2>
<ul>
<li>[Onboarding de clientes]</li>
<li>[Gestión de relaciones]</li>
<li>[Renovaciones y expansión]</li>
<li>[Recolección de feedback de producto]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Años de experiencia en CS]</li>
<li>[Conocimiento de la industria]</li>
<li>[Habilidades de comunicación]</li>
<li>[Aptitud técnica]</li>
</ul>

<h2>Métricas que Liderarás</h2>
<ul>
<li>[NRR (Retención Neta de Ingresos)]</li>
<li>[Scores de salud de clientes]</li>
<li>[NPS y satisfacción]</li>
</ul>

<h2>Camino de Crecimiento</h2>
<ul>
<li>[Progresión de carrera]</li>
<li>[Oportunidades de liderazgo]</li>
<li>[Exposición cross-funcional]</li>
</ul>`,
    },
  },
  {
    id: "support-specialist",
    category: "support",
    name: "Especialista de Soporte",
    description: "Posiciones de soporte técnico y help desk",
    icon: "ShieldIcon",
    previewSections: ["Sobre el Puesto", "Tareas Diarias", "Requisitos", "Beneficios"],
    content: {
      description: `<h2>Sobre el Puesto</h2>
<p>[Describe el equipo de soporte y base de clientes]</p>

<h2>Tareas Diarias</h2>
<ul>
<li>[Gestión de tickets]</li>
<li>[Comunicación con clientes]</li>
<li>[Resolución de problemas]</li>
<li>[Actualización de documentación]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Experiencia en servicio al cliente]</li>
<li>[Habilidades de troubleshooting técnico]</li>
<li>[Habilidades de comunicación]</li>
<li>[Dominio de herramientas]</li>
</ul>

<h2>Horario</h2>
<ul>
<li>[Horas de trabajo]</li>
<li>[Flexibilidad de turnos]</li>
<li>[Política de trabajo remoto]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Salario competitivo]</li>
<li>[Capacitación incluida]</li>
<li>[Avance profesional]</li>
</ul>`,
    },
  },

  // ============ GENERAL ROLES ============
  {
    id: "general-simple",
    category: "general",
    name: "Plantilla Simple",
    description: "Estructura mínima para publicaciones rápidas",
    icon: "EditIcon",
    previewSections: ["Sobre", "Responsabilidades", "Requisitos"],
    content: {
      description: `<h2>Sobre el Puesto</h2>
<p>[Breve descripción del puesto]</p>

<h2>Responsabilidades</h2>
<ul>
<li>[Responsabilidad clave #1]</li>
<li>[Responsabilidad clave #2]</li>
<li>[Responsabilidad clave #3]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Requisito #1]</li>
<li>[Requisito #2]</li>
<li>[Requisito #3]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Beneficio #1]</li>
<li>[Beneficio #2]</li>
</ul>`,
    },
  },
  {
    id: "general-comprehensive",
    category: "general",
    name: "Plantilla Completa",
    description: "Plantilla completa para publicaciones detalladas",
    icon: "ListIcon",
    previewSections: ["Empresa", "Puesto", "Requisitos", "Beneficios", "Proceso"],
    content: {
      description: `<h2>Sobre Nuestra Empresa</h2>
<p>[Descripción de la empresa y misión]</p>

<h2>Sobre el Puesto</h2>
<p>[Descripción detallada del rol e impacto]</p>

<h2>Lo que Harás</h2>
<ul>
<li>[Responsabilidad #1]</li>
<li>[Responsabilidad #2]</li>
<li>[Responsabilidad #3]</li>
<li>[Responsabilidad #4]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Requisito indispensable #1]</li>
<li>[Requisito indispensable #2]</li>
<li>[Requisito indispensable #3]</li>
</ul>

<h2>Deseable</h2>
<ul>
<li>[Cualificación adicional #1]</li>
<li>[Cualificación adicional #2]</li>
</ul>

<h2>Beneficios</h2>
<ul>
<li>[Compensación]</li>
<li>[Beneficios de salud]</li>
<li>[Días libres]</li>
<li>[Desarrollo profesional]</li>
<li>[Ambiente de trabajo]</li>
</ul>

<h2>Nuestro Proceso de Contratación</h2>
<ol>
<li>[Revisión de aplicación]</li>
<li>[Llamada inicial]</li>
<li>[Evaluación técnica/habilidades]</li>
<li>[Entrevistas con el equipo]</li>
<li>[Oferta]</li>
</ol>

<h2>Igualdad de Oportunidades</h2>
<p>[Declaración de EEO]</p>`,
    },
  },
  {
    id: "internship",
    category: "general",
    name: "Pasantía",
    description: "Posiciones de nivel inicial y pasantías",
    icon: "TeamsIcon",
    previewSections: ["Programa", "Lo que Aprenderás", "Requisitos", "Detalles"],
    content: {
      description: `<h2>Programa de Pasantía</h2>
<p>[Describe el programa de pasantía y sus objetivos]</p>

<h2>Lo que Aprenderás</h2>
<ul>
<li>[Área de habilidad #1]</li>
<li>[Área de habilidad #2]</li>
<li>[Oportunidades de mentoría]</li>
</ul>

<h2>Proyectos en los que Podrías Trabajar</h2>
<ul>
<li>[Ejemplo de proyecto #1]</li>
<li>[Ejemplo de proyecto #2]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Estado educativo]</li>
<li>[Cursos relevantes]</li>
<li>[Habilidades o intereses]</li>
</ul>

<h2>Detalles del Programa</h2>
<ul>
<li><strong>Duración:</strong> [X semanas/meses]</li>
<li><strong>Ubicación:</strong> [Oficina/Remoto/Híbrido]</li>
<li><strong>Compensación:</strong> [Detalles de pago/estipendio]</li>
<li><strong>Fecha de Inicio:</strong> [Marco temporal]</li>
</ul>

<h2>Cómo Aplicar</h2>
<p>[Instrucciones de aplicación y qué incluir]</p>`,
    },
  },
]

/**
 * Portuguese (Brazil) job posting templates
 */
export const JOB_POSTING_TEMPLATES_PT_BR: JobPostingTemplate[] = [
  // ============ TECH ROLES ============
  {
    id: "software-engineer",
    category: "tech",
    name: "Engenheiro de Software",
    description: "Vagas de desenvolvedor full-stack, backend ou frontend",
    icon: "CodeIcon",
    previewSections: ["Sobre a Vaga", "O que Você Fará", "Stack Tecnológico", "Requisitos"],
    content: {
      description: `<h2>Sobre a Vaga</h2>
<p>[Breve descrição da posição e seu impacto na empresa]</p>

<h2>O que Você Fará</h2>
<ul>
<li>[Responsabilidade principal #1]</li>
<li>[Responsabilidade principal #2]</li>
<li>[Responsabilidade principal #3]</li>
<li>[Colaboração com outras equipes]</li>
</ul>

<h2>Stack Tecnológico</h2>
<ul>
<li><strong>Linguagens:</strong> [ex., TypeScript, Python, Go]</li>
<li><strong>Frameworks:</strong> [ex., React, Node.js, Django]</li>
<li><strong>Infraestrutura:</strong> [ex., AWS, Docker, Kubernetes]</li>
<li><strong>Ferramentas:</strong> [ex., Git, CI/CD, monitoramento]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Anos de experiência]</li>
<li>[Habilidades técnicas necessárias]</li>
<li>[Soft skills]</li>
</ul>

<h2>Diferenciais</h2>
<ul>
<li>[Habilidade adicional #1]</li>
<li>[Habilidade adicional #2]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Faixa de compensação]</li>
<li>[Benefícios de saúde]</li>
<li>[Modalidade de trabalho]</li>
<li>[Oportunidades de crescimento]</li>
</ul>`,
    },
  },
  {
    id: "product-manager",
    category: "tech",
    name: "Product Manager",
    description: "Posições de gestão de produto técnico",
    icon: "JourneyIcon",
    previewSections: ["A Oportunidade", "Responsabilidades", "Requisitos", "Benefícios"],
    content: {
      description: `<h2>A Oportunidade</h2>
<p>[Descreva a área de produto e impacto no negócio]</p>

<h2>O que Você Liderará</h2>
<ul>
<li>[Área de produto #1]</li>
<li>[Área de produto #2]</li>
<li>[Relacionamento com stakeholders]</li>
</ul>

<h2>Responsabilidades Diárias</h2>
<ul>
<li>[Planejamento e priorização do roadmap]</li>
<li>[Colaboração cross-funcional]</li>
<li>[Análise de dados e métricas]</li>
<li>[Pesquisa e feedback de usuários]</li>
</ul>

<h2>O que Você Traz</h2>
<ul>
<li>[Anos de experiência como PM]</li>
<li>[Requisitos de background técnico]</li>
<li>[Experiência na indústria]</li>
<li>[Habilidades analíticas]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Compensação]</li>
<li>[Equity/opções de ações]</li>
<li>[Desenvolvimento profissional]</li>
</ul>`,
    },
  },
  {
    id: "devops-engineer",
    category: "tech",
    name: "DevOps / SRE",
    description: "Vagas de infraestrutura, confiabilidade e plataforma",
    icon: "SettingsIcon",
    previewSections: ["Missão", "Responsabilidades", "Requisitos Técnicos", "Benefícios"],
    content: {
      description: `<h2>Missão</h2>
<p>[Descreva os objetivos de infraestrutura e metas de confiabilidade]</p>

<h2>Responsabilidades Principais</h2>
<ul>
<li>[Automação de infraestrutura]</li>
<li>[Monitoramento e alertas]</li>
<li>[Resposta a incidentes e plantão]</li>
<li>[Segurança e compliance]</li>
</ul>

<h2>Requisitos Técnicos</h2>
<ul>
<li><strong>Cloud:</strong> [Experiência em AWS/GCP/Azure]</li>
<li><strong>Containers:</strong> [Docker, Kubernetes]</li>
<li><strong>IaC:</strong> [Terraform, Pulumi, Ansible]</li>
<li><strong>Scripting:</strong> [Python, Bash, Go]</li>
</ul>

<h2>Como é o Sucesso</h2>
<ul>
<li>[Métricas de uptime e confiabilidade]</li>
<li>[Melhorias na frequência de deploy]</li>
<li>[Capacitação da equipe e documentação]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Compensação por plantão]</li>
<li>[Orçamento de aprendizado]</li>
<li>[Política de trabalho remoto]</li>
</ul>`,
    },
  },
  {
    id: "data-scientist",
    category: "tech",
    name: "Cientista de Dados / ML",
    description: "Vagas de ciência de dados, analytics e machine learning",
    icon: "DashboardIcon",
    previewSections: ["Sobre a Equipe", "Projetos", "Habilidades Necessárias", "Benefícios"],
    content: {
      description: `<h2>Sobre a Equipe</h2>
<p>[Descreva a equipe de dados/ML e sua missão]</p>

<h2>Projetos em que Você Trabalhará</h2>
<ul>
<li>[Projeto de ML/AI #1]</li>
<li>[Projeto de pipeline de dados ou analytics]</li>
<li>[Pesquisa e experimentação]</li>
</ul>

<h2>Habilidades Técnicas</h2>
<ul>
<li><strong>Linguagens:</strong> [Python, SQL, R]</li>
<li><strong>Frameworks de ML:</strong> [TensorFlow, PyTorch, scikit-learn]</li>
<li><strong>Ferramentas de Dados:</strong> [Spark, Airflow, dbt]</li>
<li><strong>Estatística:</strong> [Design experimental, teste de hipóteses]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Requisitos de formação]</li>
<li>[Anos de experiência]</li>
<li>[Experiência em publicações ou pesquisa]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Orçamento para conferências e aprendizado]</li>
<li>[Recursos de GPU/computação]</li>
<li>[Tempo alocado para pesquisa]</li>
</ul>`,
    },
  },

  // ============ BUSINESS ROLES ============
  {
    id: "sales-representative",
    category: "business",
    name: "Representante de Vendas",
    description: "Vagas de executivo de contas e desenvolvimento de vendas",
    icon: "BriefcaseIcon",
    previewSections: ["A Vaga", "O que Você Fará", "Requisitos", "Compensação"],
    content: {
      description: `<h2>A Vaga</h2>
<p>[Descreva o território ou segmento de vendas]</p>

<h2>O que Você Fará</h2>
<ul>
<li>[Prospecção e geração de leads]</li>
<li>[Gestão do ciclo de vendas]</li>
<li>[Construção de relacionamento com clientes]</li>
<li>[Cumprimento de metas]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Anos de experiência em vendas]</li>
<li>[Conhecimento da indústria]</li>
<li>[Domínio de CRM]</li>
<li>[Habilidades de comunicação]</li>
</ul>

<h2>Compensação</h2>
<ul>
<li>[Faixa de salário base]</li>
<li>[Estrutura de comissões]</li>
<li>[OTE (Ganhos no alvo)]</li>
<li>[Aceleradores e bônus]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Ferramentas de vendas fornecidas]</li>
<li>[Treinamento e capacitação]</li>
<li>[Avanço na carreira]</li>
</ul>`,
    },
  },
  {
    id: "marketing-manager",
    category: "business",
    name: "Gerente de Marketing",
    description: "Posições de marketing de marca, crescimento e conteúdo",
    icon: "MailIcon",
    previewSections: ["Sobre a Vaga", "Responsabilidades", "Requisitos", "Benefícios"],
    content: {
      description: `<h2>Sobre a Vaga</h2>
<p>[Descreva a função de marketing e a equipe]</p>

<h2>Responsabilidades</h2>
<ul>
<li>[Planejamento e execução de campanhas]</li>
<li>[Estratégia de conteúdo]</li>
<li>[Analytics de performance]</li>
<li>[Gestão de orçamento]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Anos de experiência em marketing]</li>
<li>[Experiência em canais (digital, conteúdo, marca)]</li>
<li>[Domínio de ferramentas]</li>
<li>[Equilíbrio criativo e analítico]</li>
</ul>

<h2>Diferenciais</h2>
<ul>
<li>[Experiência na indústria]</li>
<li>[Experiência específica B2B ou B2C]</li>
<li>[Background em agência ou in-house]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Orçamento de marketing para gerir]</li>
<li>[Liberdade criativa]</li>
<li>[Participação em conferências]</li>
</ul>`,
    },
  },
  {
    id: "operations-manager",
    category: "business",
    name: "Gerente de Operações",
    description: "Operações, logística e melhoria de processos",
    icon: "SettingsIcon",
    previewSections: ["Resumo", "Responsabilidades Principais", "Requisitos", "Benefícios"],
    content: {
      description: `<h2>Resumo</h2>
<p>[Descreva a função de operações e escopo]</p>

<h2>Responsabilidades Principais</h2>
<ul>
<li>[Otimização de processos]</li>
<li>[Gestão de equipes]</li>
<li>[Relacionamento com fornecedores]</li>
<li>[Relatórios e analytics]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Anos de experiência em operações]</li>
<li>[Experiência em liderança]</li>
<li>[Conhecimento de sistemas e ferramentas]</li>
<li>[Habilidades de resolução de problemas]</li>
</ul>

<h2>Como é o Sucesso</h2>
<ul>
<li>[Melhorias em eficiência]</li>
<li>[Economia de custos]</li>
<li>[Desenvolvimento da equipe]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Faixa de compensação]</li>
<li>[Desenvolvimento profissional]</li>
<li>[Equilíbrio vida-trabalho]</li>
</ul>`,
    },
  },

  // ============ SUPPORT ROLES ============
  {
    id: "customer-success-manager",
    category: "support",
    name: "Customer Success Manager",
    description: "Vagas de relacionamento e retenção de clientes",
    icon: "UsersIcon",
    previewSections: ["A Oportunidade", "Responsabilidades", "Requisitos", "Crescimento"],
    content: {
      description: `<h2>A Oportunidade</h2>
<p>[Descreva a função de customer success e impacto]</p>

<h2>Responsabilidades</h2>
<ul>
<li>[Onboarding de clientes]</li>
<li>[Gestão de relacionamentos]</li>
<li>[Renovações e expansão]</li>
<li>[Coleta de feedback de produto]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Anos de experiência em CS]</li>
<li>[Conhecimento da indústria]</li>
<li>[Habilidades de comunicação]</li>
<li>[Aptidão técnica]</li>
</ul>

<h2>Métricas que Você Liderará</h2>
<ul>
<li>[NRR (Retenção Líquida de Receita)]</li>
<li>[Scores de saúde dos clientes]</li>
<li>[NPS e satisfação]</li>
</ul>

<h2>Caminho de Crescimento</h2>
<ul>
<li>[Progressão de carreira]</li>
<li>[Oportunidades de liderança]</li>
<li>[Exposição cross-funcional]</li>
</ul>`,
    },
  },
  {
    id: "support-specialist",
    category: "support",
    name: "Especialista de Suporte",
    description: "Posições de suporte técnico e help desk",
    icon: "ShieldIcon",
    previewSections: ["Sobre a Vaga", "Tarefas Diárias", "Requisitos", "Benefícios"],
    content: {
      description: `<h2>Sobre a Vaga</h2>
<p>[Descreva a equipe de suporte e base de clientes]</p>

<h2>Tarefas Diárias</h2>
<ul>
<li>[Gestão de tickets]</li>
<li>[Comunicação com clientes]</li>
<li>[Resolução de problemas]</li>
<li>[Atualização de documentação]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Experiência em atendimento ao cliente]</li>
<li>[Habilidades de troubleshooting técnico]</li>
<li>[Habilidades de comunicação]</li>
<li>[Domínio de ferramentas]</li>
</ul>

<h2>Horário</h2>
<ul>
<li>[Horário de trabalho]</li>
<li>[Flexibilidade de turnos]</li>
<li>[Política de trabalho remoto]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Salário competitivo]</li>
<li>[Treinamento incluso]</li>
<li>[Avanço na carreira]</li>
</ul>`,
    },
  },

  // ============ GENERAL ROLES ============
  {
    id: "general-simple",
    category: "general",
    name: "Modelo Simples",
    description: "Estrutura mínima para publicações rápidas",
    icon: "EditIcon",
    previewSections: ["Sobre", "Responsabilidades", "Requisitos"],
    content: {
      description: `<h2>Sobre a Vaga</h2>
<p>[Breve descrição da posição]</p>

<h2>Responsabilidades</h2>
<ul>
<li>[Responsabilidade principal #1]</li>
<li>[Responsabilidade principal #2]</li>
<li>[Responsabilidade principal #3]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Requisito #1]</li>
<li>[Requisito #2]</li>
<li>[Requisito #3]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Benefício #1]</li>
<li>[Benefício #2]</li>
</ul>`,
    },
  },
  {
    id: "general-comprehensive",
    category: "general",
    name: "Modelo Completo",
    description: "Modelo completo para publicações detalhadas",
    icon: "ListIcon",
    previewSections: ["Empresa", "Vaga", "Requisitos", "Benefícios", "Processo"],
    content: {
      description: `<h2>Sobre Nossa Empresa</h2>
<p>[Descrição da empresa e missão]</p>

<h2>Sobre a Vaga</h2>
<p>[Descrição detalhada do papel e impacto]</p>

<h2>O que Você Fará</h2>
<ul>
<li>[Responsabilidade #1]</li>
<li>[Responsabilidade #2]</li>
<li>[Responsabilidade #3]</li>
<li>[Responsabilidade #4]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Requisito indispensável #1]</li>
<li>[Requisito indispensável #2]</li>
<li>[Requisito indispensável #3]</li>
</ul>

<h2>Diferenciais</h2>
<ul>
<li>[Qualificação adicional #1]</li>
<li>[Qualificação adicional #2]</li>
</ul>

<h2>Benefícios</h2>
<ul>
<li>[Compensação]</li>
<li>[Benefícios de saúde]</li>
<li>[Folgas]</li>
<li>[Desenvolvimento profissional]</li>
<li>[Ambiente de trabalho]</li>
</ul>

<h2>Nosso Processo Seletivo</h2>
<ol>
<li>[Análise de candidatura]</li>
<li>[Ligação inicial]</li>
<li>[Avaliação técnica/habilidades]</li>
<li>[Entrevistas com a equipe]</li>
<li>[Oferta]</li>
</ol>

<h2>Igualdade de Oportunidades</h2>
<p>[Declaração de EEO]</p>`,
    },
  },
  {
    id: "internship",
    category: "general",
    name: "Estágio",
    description: "Posições de nível inicial e estágios",
    icon: "TeamsIcon",
    previewSections: ["Programa", "O que Você Aprenderá", "Requisitos", "Detalhes"],
    content: {
      description: `<h2>Programa de Estágio</h2>
<p>[Descreva o programa de estágio e seus objetivos]</p>

<h2>O que Você Aprenderá</h2>
<ul>
<li>[Área de habilidade #1]</li>
<li>[Área de habilidade #2]</li>
<li>[Oportunidades de mentoria]</li>
</ul>

<h2>Projetos em que Você Pode Trabalhar</h2>
<ul>
<li>[Exemplo de projeto #1]</li>
<li>[Exemplo de projeto #2]</li>
</ul>

<h2>Requisitos</h2>
<ul>
<li>[Status educacional]</li>
<li>[Cursos relevantes]</li>
<li>[Habilidades ou interesses]</li>
</ul>

<h2>Detalhes do Programa</h2>
<ul>
<li><strong>Duração:</strong> [X semanas/meses]</li>
<li><strong>Local:</strong> [Escritório/Remoto/Híbrido]</li>
<li><strong>Compensação:</strong> [Detalhes de remuneração/bolsa]</li>
<li><strong>Data de Início:</strong> [Período]</li>
</ul>

<h2>Como se Candidatar</h2>
<p>[Instruções de candidatura e o que incluir]</p>`,
    },
  },
]

/**
 * Default job posting templates (backward compatibility alias)
 */
export const JOB_POSTING_TEMPLATES = JOB_POSTING_TEMPLATES_EN

/**
 * Get job posting templates for a specific locale
 */
export function getJobPostingTemplates(locale: string): JobPostingTemplate[] {
  switch (locale) {
    case "es":
      return JOB_POSTING_TEMPLATES_ES
    case "pt-BR":
      return JOB_POSTING_TEMPLATES_PT_BR
    default:
      return JOB_POSTING_TEMPLATES_EN
  }
}

/**
 * Get templates filtered by category
 */
export function getTemplatesByCategory(
  category: JobPostingTemplateCategory | "all",
  locale: string = "en"
): JobPostingTemplate[] {
  const templates = getJobPostingTemplates(locale)
  if (category === "all") return templates
  return templates.filter((t) => t.category === category)
}

/**
 * Get a single template by ID
 */
export function getTemplateById(id: string, locale: string = "en"): JobPostingTemplate | undefined {
  return getJobPostingTemplates(locale).find((t) => t.id === id)
}
