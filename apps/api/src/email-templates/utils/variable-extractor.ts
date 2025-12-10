/**
 * Email template variable extraction utility.
 * Extracts valid variable keys from template subject and body.
 */

const VARIABLE_REGEX = /\{\{(\w+)\}\}/g

/**
 * Valid template variables that can be used in email templates.
 * These match the frontend's EMAIL_VARIABLES constant.
 */
export const VALID_VARIABLES = [
  "applicantName",
  "applicantEmail",
  "journeyTitle",
  "journeyDepartment",
  "journeyLocation",
  "organizationName",
  "currentDate",
] as const

export type ValidVariable = (typeof VALID_VARIABLES)[number]

/**
 * Extracts valid variable keys from template subject and body.
 * Only returns variables that are in the VALID_VARIABLES list.
 *
 * @param subject - Email subject line
 * @param body - Email body HTML content
 * @returns Sorted array of unique valid variable keys
 */
export function extractVariables(subject: string, body: string): string[] {
  const combined = `${subject} ${body}`
  const matches = combined.matchAll(VARIABLE_REGEX)
  const variables = new Set<string>()

  for (const match of matches) {
    const key = match[1]
    if (VALID_VARIABLES.includes(key as ValidVariable)) {
      variables.add(key)
    }
  }

  return Array.from(variables).sort()
}

/**
 * Checks if a variable key is valid.
 *
 * @param key - Variable key to check
 * @returns True if the key is a valid template variable
 */
export function isValidVariable(key: string): key is ValidVariable {
  return VALID_VARIABLES.includes(key as ValidVariable)
}
