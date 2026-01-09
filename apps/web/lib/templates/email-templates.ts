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
 * English email templates
 */
export const EMAIL_TEMPLATES_EN: EmailTemplatePickerTemplate[] = [
  // ============ WELCOME ============
  {
    id: "application-received",
    category: "welcome",
    name: "Application Received",
    description: "Sent when an applicant submits their application",
    icon: "SendIcon",
    previewSubject: "Thank you for applying to {{jobTitle}}",
    content: {
      name: "Application Received",
      subject: "Thank you for applying to {{jobTitle}} at {{organizationName}}",
      body: `<p>Hi {{applicantName}},</p>

<p>Thanks so much for applying to the {{jobTitle}} position at {{organizationName}}. We're excited to learn more about you!</p>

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
    previewSubject: "Your application for {{jobTitle}} is confirmed",
    content: {
      name: "Application Confirmed",
      subject: "Your application for {{jobTitle}} is confirmed",
      body: `<p>Hi {{applicantName}},</p>

<p>Just a quick note to confirm we've received your application for {{jobTitle}} in our {{jobDepartment}} team.</p>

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
    name: "Interview Invitation - Booking",
    description: "Invite candidates to book their interview time",
    icon: "ClockIcon",
    previewSubject: "Schedule your interview for {{jobTitle}} at {{organizationName}}",
    content: {
      name: "Interview Invitation - Booking",
      subject: "Schedule your interview for {{jobTitle}} at {{organizationName}}",
      body: `<p>Hi {{applicantName}},</p>

<p>Great news! We've reviewed your application for {{jobTitle}} and would love to meet you.</p>

<p>Please select a time that works best for you using the link below:</p>

<p><a href="{{interviewBookingLink}}" style="color: #2563eb; text-decoration: underline;">{{interviewBookingLink}}</a></p>

<p>You'll be meeting with {{interviewerNames}} to discuss the role and learn more about our {{jobDepartment}} team.</p>

<p>We look forward to speaking with you!</p>

<p>Best regards,<br>The {{organizationName}} Team</p>`,
      category: TemplateCategory.INTERVIEW_INVITATION,
      status: TemplateStatus.PUBLISHED,
      description: "Invite candidates to book their interview time",
    },
  },

  // ============ FOLLOW-UP ============
  {
    id: "application-follow-up",
    category: "follow_up",
    name: "Application Follow-up",
    description: "Follow up with candidates during the review process",
    icon: "CheckIcon",
    previewSubject: "Following up on your {{jobTitle}} application",
    content: {
      name: "Application Follow-up",
      subject: "Following up on your {{jobTitle}} application",
      body: `<p>Hi {{applicantName}},</p>

<p>Hope you're doing well! I wanted to follow up on your application for the {{jobTitle}} position.</p>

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
    previewSubject: "Reminder: {{jobTitle}} application at {{organizationName}}",
    content: {
      name: "Friendly Reminder",
      subject: "Reminder: {{jobTitle}} application at {{organizationName}}",
      body: `<p>Hi {{applicantName}},</p>

<p>Just a friendly reminder about your application for the {{jobTitle}} position at {{organizationName}}.</p>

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
    previewSubject: "Update on your {{jobTitle}} application",
    content: {
      name: "Application Update",
      subject: "Update on your {{jobTitle}} application",
      body: `<p>Hi {{applicantName}},</p>

<p>Thank you again for your interest in the {{jobTitle}} position at {{organizationName}} and for taking the time to apply.</p>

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
 * Spanish email templates
 */
export const EMAIL_TEMPLATES_ES: EmailTemplatePickerTemplate[] = [
  // ============ WELCOME ============
  {
    id: "application-received",
    category: "welcome",
    name: "Solicitud Recibida",
    description: "Se envía cuando un candidato presenta su solicitud",
    icon: "SendIcon",
    previewSubject: "Gracias por aplicar a {{jobTitle}}",
    content: {
      name: "Solicitud Recibida",
      subject: "Gracias por aplicar a {{jobTitle}} en {{organizationName}}",
      body: `<p>Hola {{applicantName}},</p>

<p>¡Muchas gracias por aplicar al puesto de {{jobTitle}} en {{organizationName}}! Estamos emocionados de conocer más sobre ti.</p>

<p>Hemos recibido tu solicitud y nuestro equipo la está revisando. Te contactaremos pronto con los próximos pasos.</p>

<p>Mientras tanto, no dudes en contactarnos si tienes alguna pregunta.</p>

<p>Saludos,<br>El equipo de {{organizationName}}</p>`,
      category: TemplateCategory.WELCOME,
      status: TemplateStatus.PUBLISHED,
      description: "Se envía cuando un candidato presenta su solicitud",
    },
  },

  // ============ CONFIRMATION ============
  {
    id: "application-confirmed",
    category: "confirmation",
    name: "Solicitud Confirmada",
    description: "Confirma la recepción de la solicitud con los próximos pasos",
    icon: "MailIcon",
    previewSubject: "Tu solicitud para {{jobTitle}} está confirmada",
    content: {
      name: "Solicitud Confirmada",
      subject: "Tu solicitud para {{jobTitle}} está confirmada",
      body: `<p>Hola {{applicantName}},</p>

<p>Solo una nota rápida para confirmar que hemos recibido tu solicitud para {{jobTitle}} en nuestro equipo de {{jobDepartment}}.</p>

<p>Esto es lo que sigue:</p>
<ul>
  <li>Nuestro equipo de contratación revisará tu solicitud</li>
  <li>Si hay una buena compatibilidad, te contactaremos para programar una conversación</li>
  <li>Puedes esperar noticias nuestras en la próxima semana o dos</li>
</ul>

<p>¡Gracias por tu interés en unirte a {{organizationName}}!</p>

<p>Saludos,<br>El equipo de {{organizationName}}</p>`,
      category: TemplateCategory.CONFIRMATION,
      status: TemplateStatus.PUBLISHED,
      description: "Confirma la recepción de la solicitud con los próximos pasos",
    },
  },

  // ============ INTERVIEW INVITATION ============
  {
    id: "interview-invitation",
    category: "interview",
    name: "Invitación a Entrevista - Reserva",
    description: "Invita a los candidatos a reservar su horario de entrevista",
    icon: "ClockIcon",
    previewSubject: "Agenda tu entrevista para {{jobTitle}} en {{organizationName}}",
    content: {
      name: "Invitación a Entrevista - Reserva",
      subject: "Agenda tu entrevista para {{jobTitle}} en {{organizationName}}",
      body: `<p>Hola {{applicantName}},</p>

<p>¡Buenas noticias! Hemos revisado tu solicitud para {{jobTitle}} y nos encantaría conocerte.</p>

<p>Por favor, selecciona el horario que mejor te convenga usando el siguiente enlace:</p>

<p><a href="{{interviewBookingLink}}" style="color: #2563eb; text-decoration: underline;">{{interviewBookingLink}}</a></p>

<p>Te reunirás con {{interviewerNames}} para conversar sobre el puesto y conocer más sobre nuestro equipo de {{jobDepartment}}.</p>

<p>¡Esperamos hablar contigo pronto!</p>

<p>Saludos,<br>El equipo de {{organizationName}}</p>`,
      category: TemplateCategory.INTERVIEW_INVITATION,
      status: TemplateStatus.PUBLISHED,
      description: "Invita a los candidatos a reservar su horario de entrevista",
    },
  },

  // ============ FOLLOW-UP ============
  {
    id: "application-follow-up",
    category: "follow_up",
    name: "Seguimiento de Solicitud",
    description: "Seguimiento con candidatos durante el proceso de revisión",
    icon: "CheckIcon",
    previewSubject: "Seguimiento de tu solicitud para {{jobTitle}}",
    content: {
      name: "Seguimiento de Solicitud",
      subject: "Seguimiento de tu solicitud para {{jobTitle}}",
      body: `<p>Hola {{applicantName}},</p>

<p>¡Espero que estés bien! Quería hacer un seguimiento de tu solicitud para el puesto de {{jobTitle}}.</p>

<p>Todavía estamos trabajando en nuestro proceso de revisión, y quería que supieras que no nos hemos olvidado de ti. Estas cosas a veces toman más tiempo de lo esperado, pero agradecemos tu paciencia.</p>

<p>Te contactaremos pronto con una actualización.</p>

<p>¡Gracias por tu interés continuo en {{organizationName}}!</p>

<p>Saludos,<br>El equipo de {{organizationName}}</p>`,
      category: TemplateCategory.FOLLOW_UP,
      status: TemplateStatus.PUBLISHED,
      description: "Seguimiento con candidatos durante el proceso de revisión",
    },
  },

  // ============ REMINDER ============
  {
    id: "friendly-reminder",
    category: "reminder",
    name: "Recordatorio Amigable",
    description: "Recordar a los candidatos sobre elementos pendientes o plazos",
    icon: "BellIcon",
    previewSubject: "Recordatorio: Solicitud para {{jobTitle}} en {{organizationName}}",
    content: {
      name: "Recordatorio Amigable",
      subject: "Recordatorio: Solicitud para {{jobTitle}} en {{organizationName}}",
      body: `<p>Hola {{applicantName}},</p>

<p>Solo un recordatorio amigable sobre tu solicitud para el puesto de {{jobTitle}} en {{organizationName}}.</p>

<p>Si tienes documentos que enviar o información que proporcionar, por favor envíanoslos cuando puedas.</p>

<p>¡Cuéntanos si tienes alguna pregunta!</p>

<p>Gracias,<br>El equipo de {{organizationName}}</p>`,
      category: TemplateCategory.REMINDER,
      status: TemplateStatus.PUBLISHED,
      description: "Recordar a los candidatos sobre elementos pendientes o plazos",
    },
  },

  // ============ REJECTION ============
  {
    id: "application-update",
    category: "rejection",
    name: "Actualización de Solicitud",
    description: "Informar respetuosamente a los candidatos que no fueron seleccionados",
    icon: "EditIcon",
    previewSubject: "Actualización sobre tu solicitud para {{jobTitle}}",
    content: {
      name: "Actualización de Solicitud",
      subject: "Actualización sobre tu solicitud para {{jobTitle}}",
      body: `<p>Hola {{applicantName}},</p>

<p>Gracias nuevamente por tu interés en el puesto de {{jobTitle}} en {{organizationName}} y por tomarte el tiempo de aplicar.</p>

<p>Después de una cuidadosa consideración, hemos decidido continuar con otros candidatos cuya experiencia se ajusta más a lo que estamos buscando en este momento.</p>

<p>Esta no fue una decisión fácil—recibimos muchas solicitudes sólidas. Apreciamos genuinamente tu interés en unirte a nuestro equipo, y te animamos a estar atento a nuestra página de carreras para futuras oportunidades que puedan ser una mejor coincidencia.</p>

<p>¡Te deseamos todo lo mejor en tu búsqueda de empleo!</p>

<p>Cordiales saludos,<br>El equipo de {{organizationName}}</p>`,
      category: TemplateCategory.REJECTION,
      status: TemplateStatus.PUBLISHED,
      description: "Informar respetuosamente a los candidatos que no fueron seleccionados",
    },
  },
]

/**
 * Portuguese (Brazil) email templates
 */
export const EMAIL_TEMPLATES_PT_BR: EmailTemplatePickerTemplate[] = [
  // ============ WELCOME ============
  {
    id: "application-received",
    category: "welcome",
    name: "Candidatura Recebida",
    description: "Enviado quando um candidato envia sua candidatura",
    icon: "SendIcon",
    previewSubject: "Obrigado por se candidatar a {{jobTitle}}",
    content: {
      name: "Candidatura Recebida",
      subject: "Obrigado por se candidatar a {{jobTitle}} na {{organizationName}}",
      body: `<p>Olá {{applicantName}},</p>

<p>Muito obrigado por se candidatar à vaga de {{jobTitle}} na {{organizationName}}! Estamos animados para conhecer mais sobre você.</p>

<p>Recebemos sua candidatura e nossa equipe está revisando. Entraremos em contato em breve com os próximos passos.</p>

<p>Enquanto isso, fique à vontade para entrar em contato se tiver alguma dúvida.</p>

<p>Atenciosamente,<br>Equipe {{organizationName}}</p>`,
      category: TemplateCategory.WELCOME,
      status: TemplateStatus.PUBLISHED,
      description: "Enviado quando um candidato envia sua candidatura",
    },
  },

  // ============ CONFIRMATION ============
  {
    id: "application-confirmed",
    category: "confirmation",
    name: "Candidatura Confirmada",
    description: "Confirma o recebimento da candidatura com próximos passos",
    icon: "MailIcon",
    previewSubject: "Sua candidatura para {{jobTitle}} está confirmada",
    content: {
      name: "Candidatura Confirmada",
      subject: "Sua candidatura para {{jobTitle}} está confirmada",
      body: `<p>Olá {{applicantName}},</p>

<p>Apenas uma nota rápida para confirmar que recebemos sua candidatura para {{jobTitle}} em nossa equipe de {{jobDepartment}}.</p>

<p>O que acontece a seguir:</p>
<ul>
  <li>Nossa equipe de recrutamento revisará sua candidatura</li>
  <li>Se houver compatibilidade, entraremos em contato para agendar uma conversa</li>
  <li>Você pode esperar notícias nossas nas próximas semanas</li>
</ul>

<p>Obrigado pelo seu interesse em fazer parte da {{organizationName}}!</p>

<p>Atenciosamente,<br>Equipe {{organizationName}}</p>`,
      category: TemplateCategory.CONFIRMATION,
      status: TemplateStatus.PUBLISHED,
      description: "Confirma o recebimento da candidatura com próximos passos",
    },
  },

  // ============ INTERVIEW INVITATION ============
  {
    id: "interview-invitation",
    category: "interview",
    name: "Convite para Entrevista - Agendamento",
    description: "Convida candidatos a agendar o horário da entrevista",
    icon: "ClockIcon",
    previewSubject: "Agende sua entrevista para {{jobTitle}} na {{organizationName}}",
    content: {
      name: "Convite para Entrevista - Agendamento",
      subject: "Agende sua entrevista para {{jobTitle}} na {{organizationName}}",
      body: `<p>Olá {{applicantName}},</p>

<p>Boas notícias! Revisamos sua candidatura para {{jobTitle}} e gostaríamos de conhecê-lo.</p>

<p>Por favor, selecione o horário que funciona melhor para você usando o link abaixo:</p>

<p><a href="{{interviewBookingLink}}" style="color: #2563eb; text-decoration: underline;">{{interviewBookingLink}}</a></p>

<p>Você se reunirá com {{interviewerNames}} para conversar sobre a vaga e conhecer mais sobre nossa equipe de {{jobDepartment}}.</p>

<p>Esperamos falar com você em breve!</p>

<p>Atenciosamente,<br>Equipe {{organizationName}}</p>`,
      category: TemplateCategory.INTERVIEW_INVITATION,
      status: TemplateStatus.PUBLISHED,
      description: "Convida candidatos a agendar o horário da entrevista",
    },
  },

  // ============ FOLLOW-UP ============
  {
    id: "application-follow-up",
    category: "follow_up",
    name: "Acompanhamento de Candidatura",
    description: "Acompanhamento com candidatos durante o processo de revisão",
    icon: "CheckIcon",
    previewSubject: "Acompanhamento da sua candidatura para {{jobTitle}}",
    content: {
      name: "Acompanhamento de Candidatura",
      subject: "Acompanhamento da sua candidatura para {{jobTitle}}",
      body: `<p>Olá {{applicantName}},</p>

<p>Espero que esteja bem! Gostaria de dar um acompanhamento sobre sua candidatura para a vaga de {{jobTitle}}.</p>

<p>Ainda estamos trabalhando no processo de revisão, e queria que soubesse que não nos esquecemos de você. Essas coisas às vezes demoram um pouco mais do que o esperado, mas agradecemos sua paciência.</p>

<p>Entraremos em contato em breve com uma atualização.</p>

<p>Obrigado pelo seu interesse contínuo na {{organizationName}}!</p>

<p>Atenciosamente,<br>Equipe {{organizationName}}</p>`,
      category: TemplateCategory.FOLLOW_UP,
      status: TemplateStatus.PUBLISHED,
      description: "Acompanhamento com candidatos durante o processo de revisão",
    },
  },

  // ============ REMINDER ============
  {
    id: "friendly-reminder",
    category: "reminder",
    name: "Lembrete Amigável",
    description: "Lembrar candidatos sobre itens pendentes ou prazos",
    icon: "BellIcon",
    previewSubject: "Lembrete: Candidatura para {{jobTitle}} na {{organizationName}}",
    content: {
      name: "Lembrete Amigável",
      subject: "Lembrete: Candidatura para {{jobTitle}} na {{organizationName}}",
      body: `<p>Olá {{applicantName}},</p>

<p>Apenas um lembrete amigável sobre sua candidatura para a vaga de {{jobTitle}} na {{organizationName}}.</p>

<p>Se você tem documentos para enviar ou informações para fornecer, por favor envie-nos quando puder.</p>

<p>Avise-nos se tiver alguma dúvida!</p>

<p>Obrigado,<br>Equipe {{organizationName}}</p>`,
      category: TemplateCategory.REMINDER,
      status: TemplateStatus.PUBLISHED,
      description: "Lembrar candidatos sobre itens pendentes ou prazos",
    },
  },

  // ============ REJECTION ============
  {
    id: "application-update",
    category: "rejection",
    name: "Atualização de Candidatura",
    description: "Informar respeitosamente os candidatos que não foram selecionados",
    icon: "EditIcon",
    previewSubject: "Atualização sobre sua candidatura para {{jobTitle}}",
    content: {
      name: "Atualização de Candidatura",
      subject: "Atualização sobre sua candidatura para {{jobTitle}}",
      body: `<p>Olá {{applicantName}},</p>

<p>Obrigado novamente pelo seu interesse na vaga de {{jobTitle}} na {{organizationName}} e por dedicar tempo para se candidatar.</p>

<p>Após cuidadosa consideração, decidimos seguir com outros candidatos cuja experiência se alinha mais com o que estamos procurando no momento.</p>

<p>Esta não foi uma decisão fácil—recebemos muitas candidaturas fortes. Apreciamos genuinamente seu interesse em fazer parte da nossa equipe, e encorajamos você a ficar atento à nossa página de carreiras para futuras oportunidades que possam ser mais adequadas.</p>

<p>Desejamos tudo de melhor na sua busca por emprego!</p>

<p>Atenciosamente,<br>Equipe {{organizationName}}</p>`,
      category: TemplateCategory.REJECTION,
      status: TemplateStatus.PUBLISHED,
      description: "Informar respeitosamente os candidatos que não foram selecionados",
    },
  },
]

/**
 * Default email templates (backward compatibility alias)
 */
export const EMAIL_TEMPLATES = EMAIL_TEMPLATES_EN

/**
 * Get email templates for a specific locale
 */
export function getEmailTemplates(locale: string): EmailTemplatePickerTemplate[] {
  switch (locale) {
    case "es":
      return EMAIL_TEMPLATES_ES
    case "pt-BR":
      return EMAIL_TEMPLATES_PT_BR
    default:
      return EMAIL_TEMPLATES_EN
  }
}

/**
 * Get templates filtered by category
 */
export function getEmailTemplatesByCategory(
  category: EmailTemplatePickerCategory | "all",
  locale: string = "en"
): EmailTemplatePickerTemplate[] {
  const templates = getEmailTemplates(locale)
  if (category === "all") return templates
  return templates.filter((t) => t.category === category)
}

/**
 * Get a single template by ID
 */
export function getEmailTemplateById(
  id: string,
  locale: string = "en"
): EmailTemplatePickerTemplate | undefined {
  return getEmailTemplates(locale).find((t) => t.id === id)
}
