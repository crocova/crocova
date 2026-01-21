// =============================================================================
// INTERVIEW TEMPLATE STARTER TEMPLATES
// Pre-built templates for common interview types in multiple languages
// =============================================================================

import type {
  InterviewTemplatePickerCategory,
  InterviewTemplatePickerTemplate,
} from "@/types/interview-template-picker"

// =============================================================================
// ENGLISH TEMPLATES
// =============================================================================

export const INTERVIEW_TEMPLATES_EN: InterviewTemplatePickerTemplate[] = [
  {
    id: "technical-interview",
    category: "technical",
    name: "Technical Interview",
    description: "Coding challenges, problem-solving, and technical discussions",
    icon: "CodeIcon",
    previewBadges: ["60 min", "Video Call", "1 interviewer"],
    content: {
      name: "Technical Interview",
      meetingDescription: `<p>Hi {{candidateName}},</p>

<p>Thank you for your interest in the <strong>{{jobTitle}}</strong> position at {{organizationName}}. We're excited to move forward with your application!</p>

<p><strong>Interview Details</strong></p>
<ul>
<li><strong>Date & Time:</strong> {{interviewDateTime}}</li>
<li><strong>Duration:</strong> {{interviewDuration}}</li>
<li><strong>Interviewer(s):</strong> {{interviewerNames}}</li>
<li><strong>Meeting Link:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>What to Expect</strong></p>
<ul>
<li>Coding exercise or live coding session</li>
<li>Technical questions about your experience</li>
<li>Discussion of past projects and technical decisions</li>
<li>Time for your questions about the role and team</li>
</ul>

<p><strong>How to Prepare</strong></p>
<ul>
<li>Review fundamental data structures and algorithms</li>
<li>Be ready to explain your thought process while coding</li>
<li>Have examples of technical challenges you've solved</li>
<li>Ensure your development environment is set up</li>
</ul>

<p><strong>Need to Reschedule?</strong></p>
<p>If you need to change the time, you can reschedule using this link: {{bookingLink}}</p>

<p>We look forward to meeting you!</p>`,
      duration: 60,
      format: "VIDEO_CALL",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "system-design",
    category: "technical",
    name: "System Design Interview",
    description: "Architecture discussions, scalability, and design patterns",
    icon: "LayersIcon",
    previewBadges: ["45 min", "Video Call", "2 interviewers"],
    content: {
      name: "System Design Interview",
      meetingDescription: `<p>Hi {{candidateName}},</p>

<p>We're looking forward to the System Design interview for the <strong>{{jobTitle}}</strong> position at {{organizationName}}.</p>

<p><strong>Interview Details</strong></p>
<ul>
<li><strong>Date & Time:</strong> {{interviewDateTime}}</li>
<li><strong>Duration:</strong> {{interviewDuration}}</li>
<li><strong>Interviewer(s):</strong> {{interviewerNames}}</li>
<li><strong>Meeting Link:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>What to Expect</strong></p>
<ul>
<li>Open-ended system design problem</li>
<li>Discussion of trade-offs and constraints</li>
<li>Deep dive into specific components</li>
<li>Questions about scalability and reliability</li>
</ul>

<p><strong>How to Prepare</strong></p>
<ul>
<li>Review common system design patterns</li>
<li>Practice whiteboarding or diagramming solutions</li>
<li>Think about systems you've worked on and their architecture</li>
<li>Be prepared to discuss trade-offs in your decisions</li>
</ul>

<p><strong>Need to Reschedule?</strong></p>
<p>If you need to change the time, you can reschedule using this link: {{bookingLink}}</p>

<p>See you soon!</p>`,
      duration: 45,
      format: "VIDEO_CALL",
      interviewerCount: 2,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "behavioral-interview",
    category: "behavioral",
    name: "Behavioral Interview",
    description: "Culture fit, soft skills, and past experiences using STAR method",
    icon: "UsersIcon",
    previewBadges: ["45 min", "Video Call", "1 interviewer"],
    content: {
      name: "Behavioral Interview",
      meetingDescription: `<p>Hi {{candidateName}},</p>

<p>We're excited to invite you to a behavioral interview for the <strong>{{jobTitle}}</strong> position at {{organizationName}}.</p>

<p><strong>Interview Details</strong></p>
<ul>
<li><strong>Date & Time:</strong> {{interviewDateTime}}</li>
<li><strong>Duration:</strong> {{interviewDuration}}</li>
<li><strong>Interviewer(s):</strong> {{interviewerNames}}</li>
<li><strong>Meeting Link:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>What to Expect</strong></p>
<ul>
<li>Questions about past work experiences</li>
<li>Scenarios about teamwork and collaboration</li>
<li>Discussion of challenges you've overcome</li>
<li>Questions about your career goals</li>
</ul>

<p><strong>How to Prepare</strong></p>
<ul>
<li>Use the STAR method (Situation, Task, Action, Result)</li>
<li>Prepare examples of leadership and teamwork</li>
<li>Think about conflicts you've resolved professionally</li>
<li>Have questions ready about our culture and team</li>
</ul>

<p><strong>Need to Reschedule?</strong></p>
<p>If you need to change the time, you can reschedule using this link: {{bookingLink}}</p>

<p>Looking forward to our conversation!</p>`,
      duration: 45,
      format: "VIDEO_CALL",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "phone-screen",
    category: "screening",
    name: "Phone Screen",
    description: "Initial screening call to discuss your background and the role",
    icon: "PhoneIcon",
    previewBadges: ["30 min", "Phone Call", "1 interviewer"],
    content: {
      name: "Phone Screen",
      meetingDescription: `<p>Hi {{candidateName}},</p>

<p>Thank you for applying to the <strong>{{jobTitle}}</strong> position at {{organizationName}}. We'd like to schedule a brief phone screen to learn more about you.</p>

<p><strong>Call Details</strong></p>
<ul>
<li><strong>Date & Time:</strong> {{interviewDateTime}}</li>
<li><strong>Duration:</strong> {{interviewDuration}}</li>
<li><strong>Recruiter:</strong> {{interviewerNames}}</li>
</ul>

<p><strong>What to Expect</strong></p>
<ul>
<li>Overview of the role and company</li>
<li>Discussion of your experience and interests</li>
<li>Questions about your availability and expectations</li>
<li>Next steps in the interview process</li>
</ul>

<p><strong>How to Prepare</strong></p>
<ul>
<li>Review the job description</li>
<li>Be ready to discuss your relevant experience</li>
<li>Prepare questions about the role and company</li>
<li>Find a quiet place for the call</li>
</ul>

<p><strong>Need to Reschedule?</strong></p>
<p>If you need to change the time, you can reschedule using this link: {{bookingLink}}</p>

<p>We'll call you at the scheduled time. Talk soon!</p>`,
      duration: 30,
      format: "PHONE",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 7,
      bufferMinutes: 10,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 12,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 1 }],
    },
  },
  {
    id: "panel-interview",
    category: "panel",
    name: "Panel Interview",
    description: "Meet with multiple team members in a collaborative session",
    icon: "InterviewersIcon",
    previewBadges: ["60 min", "Video Call", "3 interviewers"],
    content: {
      name: "Panel Interview",
      meetingDescription: `<p>Hi {{candidateName}},</p>

<p>Congratulations on advancing to the panel interview for the <strong>{{jobTitle}}</strong> position at {{organizationName}}!</p>

<p><strong>Interview Details</strong></p>
<ul>
<li><strong>Date & Time:</strong> {{interviewDateTime}}</li>
<li><strong>Duration:</strong> {{interviewDuration}}</li>
<li><strong>Panel Members:</strong> {{interviewerNames}}</li>
<li><strong>Meeting Link:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>What to Expect</strong></p>
<ul>
<li>Introductions from each panel member</li>
<li>Questions from different perspectives</li>
<li>Discussion of cross-functional collaboration</li>
<li>Opportunity to ask questions to each interviewer</li>
</ul>

<p><strong>How to Prepare</strong></p>
<ul>
<li>Research each interviewer if names are provided</li>
<li>Prepare diverse examples from your experience</li>
<li>Think about how you collaborate across teams</li>
<li>Have questions ready for different perspectives</li>
</ul>

<p><strong>Need to Reschedule?</strong></p>
<p>If you need to change the time, you can reschedule using this link: {{bookingLink}}</p>

<p>The team is looking forward to meeting you!</p>`,
      duration: 60,
      format: "VIDEO_CALL",
      interviewerCount: 3,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 1,
      rescheduleDeadlineHours: 48,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "executive-interview",
    category: "final",
    name: "Executive Interview",
    description: "Final round with leadership to discuss vision and fit",
    icon: "BriefcaseIcon",
    previewBadges: ["45 min", "In Person", "1 interviewer"],
    content: {
      name: "Executive Interview",
      meetingDescription: `<p>Hi {{candidateName}},</p>

<p>We're pleased to invite you to the final round interview for the <strong>{{jobTitle}}</strong> position at {{organizationName}}. You'll be meeting with our leadership team.</p>

<p><strong>Interview Details</strong></p>
<ul>
<li><strong>Date & Time:</strong> {{interviewDateTime}}</li>
<li><strong>Duration:</strong> {{interviewDuration}}</li>
<li><strong>Meeting with:</strong> {{interviewerNames}}</li>
</ul>

<p><strong>What to Expect</strong></p>
<ul>
<li>High-level discussion about your career trajectory</li>
<li>Questions about your leadership philosophy</li>
<li>Discussion of strategic thinking and vision</li>
<li>Mutual assessment of cultural alignment</li>
</ul>

<p><strong>How to Prepare</strong></p>
<ul>
<li>Research the company's mission and recent news</li>
<li>Prepare to discuss your long-term career goals</li>
<li>Think about how you can contribute to the company's growth</li>
<li>Have thoughtful questions about company direction</li>
</ul>

<p><strong>Need to Reschedule?</strong></p>
<p>If you need to change the time, you can reschedule using this link: {{bookingLink}}</p>

<p>We're excited about this opportunity to meet you!</p>`,
      duration: 45,
      format: "IN_PERSON",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 1,
      rescheduleDeadlineHours: 48,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
]

// =============================================================================
// SPANISH TEMPLATES
// =============================================================================

export const INTERVIEW_TEMPLATES_ES: InterviewTemplatePickerTemplate[] = [
  {
    id: "technical-interview",
    category: "technical",
    name: "Entrevista Técnica",
    description: "Desafíos de programación, resolución de problemas y discusiones técnicas",
    icon: "CodeIcon",
    previewBadges: ["60 min", "Videollamada", "1 entrevistador"],
    content: {
      name: "Entrevista Técnica",
      meetingDescription: `<p>Hola {{candidateName}},</p>

<p>Gracias por tu interés en el puesto de <strong>{{jobTitle}}</strong> en {{organizationName}}. ¡Estamos emocionados de continuar con tu candidatura!</p>

<p><strong>Detalles de la Entrevista</strong></p>
<ul>
<li><strong>Fecha y Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duración:</strong> {{interviewDuration}}</li>
<li><strong>Entrevistador(es):</strong> {{interviewerNames}}</li>
<li><strong>Enlace de Reunión:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>Qué Esperar</strong></p>
<ul>
<li>Ejercicio de programación o sesión de código en vivo</li>
<li>Preguntas técnicas sobre tu experiencia</li>
<li>Discusión de proyectos anteriores y decisiones técnicas</li>
<li>Tiempo para tus preguntas sobre el rol y equipo</li>
</ul>

<p><strong>Cómo Prepararte</strong></p>
<ul>
<li>Revisa estructuras de datos y algoritmos fundamentales</li>
<li>Prepárate para explicar tu proceso de pensamiento mientras programas</li>
<li>Ten ejemplos de desafíos técnicos que hayas resuelto</li>
<li>Asegúrate de tener tu entorno de desarrollo configurado</li>
</ul>

<p><strong>¿Necesitas Reprogramar?</strong></p>
<p>Si necesitas cambiar la hora, puedes reprogramar usando este enlace: {{bookingLink}}</p>

<p>¡Esperamos conocerte!</p>`,
      duration: 60,
      format: "VIDEO_CALL",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "system-design",
    category: "technical",
    name: "Entrevista de Diseño de Sistemas",
    description: "Discusiones de arquitectura, escalabilidad y patrones de diseño",
    icon: "LayersIcon",
    previewBadges: ["45 min", "Videollamada", "2 entrevistadores"],
    content: {
      name: "Entrevista de Diseño de Sistemas",
      meetingDescription: `<p>Hola {{candidateName}},</p>

<p>Nos entusiasma la entrevista de Diseño de Sistemas para el puesto de <strong>{{jobTitle}}</strong> en {{organizationName}}.</p>

<p><strong>Detalles de la Entrevista</strong></p>
<ul>
<li><strong>Fecha y Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duración:</strong> {{interviewDuration}}</li>
<li><strong>Entrevistador(es):</strong> {{interviewerNames}}</li>
<li><strong>Enlace de Reunión:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>Qué Esperar</strong></p>
<ul>
<li>Problema de diseño de sistemas abierto</li>
<li>Discusión de compensaciones y restricciones</li>
<li>Profundización en componentes específicos</li>
<li>Preguntas sobre escalabilidad y confiabilidad</li>
</ul>

<p><strong>Cómo Prepararte</strong></p>
<ul>
<li>Revisa patrones comunes de diseño de sistemas</li>
<li>Practica dibujando soluciones en pizarra o diagramas</li>
<li>Piensa en sistemas en los que has trabajado y su arquitectura</li>
<li>Prepárate para discutir las compensaciones de tus decisiones</li>
</ul>

<p><strong>¿Necesitas Reprogramar?</strong></p>
<p>Si necesitas cambiar la hora, puedes reprogramar usando este enlace: {{bookingLink}}</p>

<p>¡Nos vemos pronto!</p>`,
      duration: 45,
      format: "VIDEO_CALL",
      interviewerCount: 2,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "behavioral-interview",
    category: "behavioral",
    name: "Entrevista Conductual",
    description: "Ajuste cultural, habilidades blandas y experiencias pasadas usando método STAR",
    icon: "UsersIcon",
    previewBadges: ["45 min", "Videollamada", "1 entrevistador"],
    content: {
      name: "Entrevista Conductual",
      meetingDescription: `<p>Hola {{candidateName}},</p>

<p>Te invitamos a una entrevista conductual para el puesto de <strong>{{jobTitle}}</strong> en {{organizationName}}.</p>

<p><strong>Detalles de la Entrevista</strong></p>
<ul>
<li><strong>Fecha y Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duración:</strong> {{interviewDuration}}</li>
<li><strong>Entrevistador(es):</strong> {{interviewerNames}}</li>
<li><strong>Enlace de Reunión:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>Qué Esperar</strong></p>
<ul>
<li>Preguntas sobre experiencias laborales anteriores</li>
<li>Escenarios sobre trabajo en equipo y colaboración</li>
<li>Discusión de desafíos que has superado</li>
<li>Preguntas sobre tus objetivos profesionales</li>
</ul>

<p><strong>Cómo Prepararte</strong></p>
<ul>
<li>Usa el método STAR (Situación, Tarea, Acción, Resultado)</li>
<li>Prepara ejemplos de liderazgo y trabajo en equipo</li>
<li>Piensa en conflictos que hayas resuelto profesionalmente</li>
<li>Ten preguntas listas sobre nuestra cultura y equipo</li>
</ul>

<p><strong>¿Necesitas Reprogramar?</strong></p>
<p>Si necesitas cambiar la hora, puedes reprogramar usando este enlace: {{bookingLink}}</p>

<p>¡Esperamos nuestra conversación!</p>`,
      duration: 45,
      format: "VIDEO_CALL",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "phone-screen",
    category: "screening",
    name: "Llamada de Filtro",
    description: "Llamada inicial para discutir tu experiencia y el puesto",
    icon: "PhoneIcon",
    previewBadges: ["30 min", "Llamada", "1 entrevistador"],
    content: {
      name: "Llamada de Filtro",
      meetingDescription: `<p>Hola {{candidateName}},</p>

<p>Gracias por aplicar al puesto de <strong>{{jobTitle}}</strong> en {{organizationName}}. Nos gustaría programar una breve llamada para conocerte mejor.</p>

<p><strong>Detalles de la Llamada</strong></p>
<ul>
<li><strong>Fecha y Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duración:</strong> {{interviewDuration}}</li>
<li><strong>Reclutador:</strong> {{interviewerNames}}</li>
</ul>

<p><strong>Qué Esperar</strong></p>
<ul>
<li>Descripción del puesto y la empresa</li>
<li>Discusión de tu experiencia e intereses</li>
<li>Preguntas sobre tu disponibilidad y expectativas</li>
<li>Siguientes pasos en el proceso de entrevista</li>
</ul>

<p><strong>Cómo Prepararte</strong></p>
<ul>
<li>Revisa la descripción del puesto</li>
<li>Prepárate para discutir tu experiencia relevante</li>
<li>Prepara preguntas sobre el puesto y la empresa</li>
<li>Encuentra un lugar tranquilo para la llamada</li>
</ul>

<p><strong>¿Necesitas Reprogramar?</strong></p>
<p>Si necesitas cambiar la hora, puedes reprogramar usando este enlace: {{bookingLink}}</p>

<p>Te llamaremos a la hora programada. ¡Hablamos pronto!</p>`,
      duration: 30,
      format: "PHONE",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 7,
      bufferMinutes: 10,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 12,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 1 }],
    },
  },
  {
    id: "panel-interview",
    category: "panel",
    name: "Entrevista de Panel",
    description: "Conoce a varios miembros del equipo en una sesión colaborativa",
    icon: "InterviewersIcon",
    previewBadges: ["60 min", "Videollamada", "3 entrevistadores"],
    content: {
      name: "Entrevista de Panel",
      meetingDescription: `<p>Hola {{candidateName}},</p>

<p>¡Felicitaciones por avanzar a la entrevista de panel para el puesto de <strong>{{jobTitle}}</strong> en {{organizationName}}!</p>

<p><strong>Detalles de la Entrevista</strong></p>
<ul>
<li><strong>Fecha y Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duración:</strong> {{interviewDuration}}</li>
<li><strong>Miembros del Panel:</strong> {{interviewerNames}}</li>
<li><strong>Enlace de Reunión:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>Qué Esperar</strong></p>
<ul>
<li>Presentaciones de cada miembro del panel</li>
<li>Preguntas desde diferentes perspectivas</li>
<li>Discusión de colaboración entre equipos</li>
<li>Oportunidad de hacer preguntas a cada entrevistador</li>
</ul>

<p><strong>Cómo Prepararte</strong></p>
<ul>
<li>Investiga a cada entrevistador si se proporcionan los nombres</li>
<li>Prepara ejemplos diversos de tu experiencia</li>
<li>Piensa en cómo colaboras entre equipos</li>
<li>Ten preguntas listas para diferentes perspectivas</li>
</ul>

<p><strong>¿Necesitas Reprogramar?</strong></p>
<p>Si necesitas cambiar la hora, puedes reprogramar usando este enlace: {{bookingLink}}</p>

<p>¡El equipo está ansioso por conocerte!</p>`,
      duration: 60,
      format: "VIDEO_CALL",
      interviewerCount: 3,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 1,
      rescheduleDeadlineHours: 48,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "executive-interview",
    category: "final",
    name: "Entrevista Ejecutiva",
    description: "Ronda final con liderazgo para discutir visión y ajuste",
    icon: "BriefcaseIcon",
    previewBadges: ["45 min", "Presencial", "1 entrevistador"],
    content: {
      name: "Entrevista Ejecutiva",
      meetingDescription: `<p>Hola {{candidateName}},</p>

<p>Nos complace invitarte a la ronda final de entrevistas para el puesto de <strong>{{jobTitle}}</strong> en {{organizationName}}. Te reunirás con nuestro equipo de liderazgo.</p>

<p><strong>Detalles de la Entrevista</strong></p>
<ul>
<li><strong>Fecha y Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duración:</strong> {{interviewDuration}}</li>
<li><strong>Reunión con:</strong> {{interviewerNames}}</li>
</ul>

<p><strong>Qué Esperar</strong></p>
<ul>
<li>Discusión de alto nivel sobre tu trayectoria profesional</li>
<li>Preguntas sobre tu filosofía de liderazgo</li>
<li>Discusión de pensamiento estratégico y visión</li>
<li>Evaluación mutua de alineamiento cultural</li>
</ul>

<p><strong>Cómo Prepararte</strong></p>
<ul>
<li>Investiga la misión de la empresa y noticias recientes</li>
<li>Prepárate para discutir tus objetivos profesionales a largo plazo</li>
<li>Piensa en cómo puedes contribuir al crecimiento de la empresa</li>
<li>Ten preguntas reflexivas sobre la dirección de la empresa</li>
</ul>

<p><strong>¿Necesitas Reprogramar?</strong></p>
<p>Si necesitas cambiar la hora, puedes reprogramar usando este enlace: {{bookingLink}}</p>

<p>¡Estamos emocionados por esta oportunidad de conocerte!</p>`,
      duration: 45,
      format: "IN_PERSON",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 1,
      rescheduleDeadlineHours: 48,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
]

// =============================================================================
// PORTUGUESE (BRAZIL) TEMPLATES
// =============================================================================

export const INTERVIEW_TEMPLATES_PT_BR: InterviewTemplatePickerTemplate[] = [
  {
    id: "technical-interview",
    category: "technical",
    name: "Entrevista Técnica",
    description: "Desafios de programação, resolução de problemas e discussões técnicas",
    icon: "CodeIcon",
    previewBadges: ["60 min", "Videochamada", "1 entrevistador"],
    content: {
      name: "Entrevista Técnica",
      meetingDescription: `<p>Olá {{candidateName}},</p>

<p>Obrigado pelo seu interesse na posição de <strong>{{jobTitle}}</strong> na {{organizationName}}. Estamos animados em continuar com sua candidatura!</p>

<p><strong>Detalhes da Entrevista</strong></p>
<ul>
<li><strong>Data e Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duração:</strong> {{interviewDuration}}</li>
<li><strong>Entrevistador(es):</strong> {{interviewerNames}}</li>
<li><strong>Link da Reunião:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>O Que Esperar</strong></p>
<ul>
<li>Exercício de programação ou sessão de código ao vivo</li>
<li>Perguntas técnicas sobre sua experiência</li>
<li>Discussão de projetos anteriores e decisões técnicas</li>
<li>Tempo para suas perguntas sobre a função e equipe</li>
</ul>

<p><strong>Como se Preparar</strong></p>
<ul>
<li>Revise estruturas de dados e algoritmos fundamentais</li>
<li>Esteja pronto para explicar seu processo de pensamento enquanto programa</li>
<li>Tenha exemplos de desafios técnicos que você resolveu</li>
<li>Certifique-se de que seu ambiente de desenvolvimento está configurado</li>
</ul>

<p><strong>Precisa Reagendar?</strong></p>
<p>Se precisar mudar o horário, você pode reagendar usando este link: {{bookingLink}}</p>

<p>Esperamos conhecê-lo!</p>`,
      duration: 60,
      format: "VIDEO_CALL",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "system-design",
    category: "technical",
    name: "Entrevista de Design de Sistemas",
    description: "Discussões de arquitetura, escalabilidade e padrões de design",
    icon: "LayersIcon",
    previewBadges: ["45 min", "Videochamada", "2 entrevistadores"],
    content: {
      name: "Entrevista de Design de Sistemas",
      meetingDescription: `<p>Olá {{candidateName}},</p>

<p>Estamos ansiosos para a entrevista de Design de Sistemas para a posição de <strong>{{jobTitle}}</strong> na {{organizationName}}.</p>

<p><strong>Detalhes da Entrevista</strong></p>
<ul>
<li><strong>Data e Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duração:</strong> {{interviewDuration}}</li>
<li><strong>Entrevistador(es):</strong> {{interviewerNames}}</li>
<li><strong>Link da Reunião:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>O Que Esperar</strong></p>
<ul>
<li>Problema de design de sistema aberto</li>
<li>Discussão de trade-offs e restrições</li>
<li>Aprofundamento em componentes específicos</li>
<li>Perguntas sobre escalabilidade e confiabilidade</li>
</ul>

<p><strong>Como se Preparar</strong></p>
<ul>
<li>Revise padrões comuns de design de sistemas</li>
<li>Pratique desenhar soluções em quadro branco ou diagramas</li>
<li>Pense em sistemas que você trabalhou e sua arquitetura</li>
<li>Esteja preparado para discutir os trade-offs de suas decisões</li>
</ul>

<p><strong>Precisa Reagendar?</strong></p>
<p>Se precisar mudar o horário, você pode reagendar usando este link: {{bookingLink}}</p>

<p>Até breve!</p>`,
      duration: 45,
      format: "VIDEO_CALL",
      interviewerCount: 2,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "behavioral-interview",
    category: "behavioral",
    name: "Entrevista Comportamental",
    description: "Fit cultural, soft skills e experiências passadas usando método STAR",
    icon: "UsersIcon",
    previewBadges: ["45 min", "Videochamada", "1 entrevistador"],
    content: {
      name: "Entrevista Comportamental",
      meetingDescription: `<p>Olá {{candidateName}},</p>

<p>Estamos animados em convidá-lo para uma entrevista comportamental para a posição de <strong>{{jobTitle}}</strong> na {{organizationName}}.</p>

<p><strong>Detalhes da Entrevista</strong></p>
<ul>
<li><strong>Data e Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duração:</strong> {{interviewDuration}}</li>
<li><strong>Entrevistador(es):</strong> {{interviewerNames}}</li>
<li><strong>Link da Reunião:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>O Que Esperar</strong></p>
<ul>
<li>Perguntas sobre experiências de trabalho anteriores</li>
<li>Cenários sobre trabalho em equipe e colaboração</li>
<li>Discussão de desafios que você superou</li>
<li>Perguntas sobre seus objetivos de carreira</li>
</ul>

<p><strong>Como se Preparar</strong></p>
<ul>
<li>Use o método STAR (Situação, Tarefa, Ação, Resultado)</li>
<li>Prepare exemplos de liderança e trabalho em equipe</li>
<li>Pense em conflitos que você resolveu profissionalmente</li>
<li>Tenha perguntas prontas sobre nossa cultura e equipe</li>
</ul>

<p><strong>Precisa Reagendar?</strong></p>
<p>Se precisar mudar o horário, você pode reagendar usando este link: {{bookingLink}}</p>

<p>Aguardamos nossa conversa!</p>`,
      duration: 45,
      format: "VIDEO_CALL",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 24,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "phone-screen",
    category: "screening",
    name: "Triagem por Telefone",
    description: "Ligação inicial para discutir sua experiência e a vaga",
    icon: "PhoneIcon",
    previewBadges: ["30 min", "Ligação", "1 entrevistador"],
    content: {
      name: "Triagem por Telefone",
      meetingDescription: `<p>Olá {{candidateName}},</p>

<p>Obrigado por se candidatar à posição de <strong>{{jobTitle}}</strong> na {{organizationName}}. Gostaríamos de agendar uma breve ligação para conhecê-lo melhor.</p>

<p><strong>Detalhes da Ligação</strong></p>
<ul>
<li><strong>Data e Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duração:</strong> {{interviewDuration}}</li>
<li><strong>Recrutador:</strong> {{interviewerNames}}</li>
</ul>

<p><strong>O Que Esperar</strong></p>
<ul>
<li>Visão geral da função e empresa</li>
<li>Discussão da sua experiência e interesses</li>
<li>Perguntas sobre sua disponibilidade e expectativas</li>
<li>Próximos passos no processo de entrevista</li>
</ul>

<p><strong>Como se Preparar</strong></p>
<ul>
<li>Revise a descrição da vaga</li>
<li>Esteja pronto para discutir sua experiência relevante</li>
<li>Prepare perguntas sobre a função e empresa</li>
<li>Encontre um lugar tranquilo para a ligação</li>
</ul>

<p><strong>Precisa Reagendar?</strong></p>
<p>Se precisar mudar o horário, você pode reagendar usando este link: {{bookingLink}}</p>

<p>Ligaremos no horário agendado. Até logo!</p>`,
      duration: 30,
      format: "PHONE",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 7,
      bufferMinutes: 10,
      allowReschedule: true,
      maxReschedules: 2,
      rescheduleDeadlineHours: 12,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 1 }],
    },
  },
  {
    id: "panel-interview",
    category: "panel",
    name: "Entrevista em Painel",
    description: "Conheça vários membros da equipe em uma sessão colaborativa",
    icon: "InterviewersIcon",
    previewBadges: ["60 min", "Videochamada", "3 entrevistadores"],
    content: {
      name: "Entrevista em Painel",
      meetingDescription: `<p>Olá {{candidateName}},</p>

<p>Parabéns por avançar para a entrevista em painel para a posição de <strong>{{jobTitle}}</strong> na {{organizationName}}!</p>

<p><strong>Detalhes da Entrevista</strong></p>
<ul>
<li><strong>Data e Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duração:</strong> {{interviewDuration}}</li>
<li><strong>Membros do Painel:</strong> {{interviewerNames}}</li>
<li><strong>Link da Reunião:</strong> {{interviewMeetingLink}}</li>
</ul>

<p><strong>O Que Esperar</strong></p>
<ul>
<li>Apresentações de cada membro do painel</li>
<li>Perguntas de diferentes perspectivas</li>
<li>Discussão de colaboração entre equipes</li>
<li>Oportunidade de fazer perguntas a cada entrevistador</li>
</ul>

<p><strong>Como se Preparar</strong></p>
<ul>
<li>Pesquise cada entrevistador se os nomes forem fornecidos</li>
<li>Prepare exemplos diversos da sua experiência</li>
<li>Pense em como você colabora entre equipes</li>
<li>Tenha perguntas prontas para diferentes perspectivas</li>
</ul>

<p><strong>Precisa Reagendar?</strong></p>
<p>Se precisar mudar o horário, você pode reagendar usando este link: {{bookingLink}}</p>

<p>A equipe está ansiosa para conhecê-lo!</p>`,
      duration: 60,
      format: "VIDEO_CALL",
      interviewerCount: 3,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 1,
      rescheduleDeadlineHours: 48,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
  {
    id: "executive-interview",
    category: "final",
    name: "Entrevista Executiva",
    description: "Rodada final com liderança para discutir visão e fit",
    icon: "BriefcaseIcon",
    previewBadges: ["45 min", "Presencial", "1 entrevistador"],
    content: {
      name: "Entrevista Executiva",
      meetingDescription: `<p>Olá {{candidateName}},</p>

<p>Temos o prazer de convidá-lo para a rodada final de entrevistas para a posição de <strong>{{jobTitle}}</strong> na {{organizationName}}. Você se reunirá com nossa equipe de liderança.</p>

<p><strong>Detalhes da Entrevista</strong></p>
<ul>
<li><strong>Data e Hora:</strong> {{interviewDateTime}}</li>
<li><strong>Duração:</strong> {{interviewDuration}}</li>
<li><strong>Reunião com:</strong> {{interviewerNames}}</li>
</ul>

<p><strong>O Que Esperar</strong></p>
<ul>
<li>Discussão de alto nível sobre sua trajetória de carreira</li>
<li>Perguntas sobre sua filosofia de liderança</li>
<li>Discussão de pensamento estratégico e visão</li>
<li>Avaliação mútua de alinhamento cultural</li>
</ul>

<p><strong>Como se Preparar</strong></p>
<ul>
<li>Pesquise a missão da empresa e notícias recentes</li>
<li>Prepare-se para discutir seus objetivos de carreira de longo prazo</li>
<li>Pense em como você pode contribuir para o crescimento da empresa</li>
<li>Tenha perguntas reflexivas sobre a direção da empresa</li>
</ul>

<p><strong>Precisa Reagendar?</strong></p>
<p>Se precisar mudar o horário, você pode reagendar usando este link: {{bookingLink}}</p>

<p>Estamos animados com esta oportunidade de conhecê-lo!</p>`,
      duration: 45,
      format: "IN_PERSON",
      interviewerCount: 1,
      enableSelfScheduling: true,
      schedulingWindowDays: 14,
      bufferMinutes: 15,
      allowReschedule: true,
      maxReschedules: 1,
      rescheduleDeadlineHours: 48,
      reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
    },
  },
]

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all interview templates for a given locale
 */
export function getInterviewTemplates(locale: string): InterviewTemplatePickerTemplate[] {
  switch (locale) {
    case "es":
      return INTERVIEW_TEMPLATES_ES
    case "pt-BR":
      return INTERVIEW_TEMPLATES_PT_BR
    default:
      return INTERVIEW_TEMPLATES_EN
  }
}

/**
 * Get interview templates filtered by category
 */
export function getInterviewTemplatesByCategory(
  category: InterviewTemplatePickerCategory | "all",
  locale: string
): InterviewTemplatePickerTemplate[] {
  const templates = getInterviewTemplates(locale)
  if (category === "all") {
    return templates
  }
  return templates.filter((t) => t.category === category)
}

/**
 * Get a single interview template by ID
 */
export function getInterviewTemplateById(
  id: string,
  locale: string
): InterviewTemplatePickerTemplate | undefined {
  const templates = getInterviewTemplates(locale)
  return templates.find((t) => t.id === id)
}
