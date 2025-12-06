export const SUPPORTED_LOCALES = ["en", "es", "pt-BR"] as const
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]
