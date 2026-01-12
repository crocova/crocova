import { ReactElement, ReactNode } from "react"

import { render, RenderOptions } from "@testing-library/react"

import { NotificationProvider } from "@/contexts/notification"

// Mock i18n context for tests
const MockI18nProvider = ({ children }: { readonly children: ReactNode }) => {
  return <>{children}</>
}

interface AllProvidersProps {
  readonly children: ReactNode
}

/**
 * Wraps components with all necessary providers for testing
 * Add more providers here as needed (Auth, Organization, etc.)
 */
const AllProviders = ({ children }: AllProvidersProps) => {
  return (
    <MockI18nProvider>
      <NotificationProvider>{children}</NotificationProvider>
    </MockI18nProvider>
  )
}

/**
 * Custom render function that wraps components with test providers
 * Use this instead of @testing-library/react's render
 */
const customRender = (ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) =>
  render(ui, { wrapper: AllProviders, ...options })

// Re-export everything from testing-library
export * from "@testing-library/react"
export { default as userEvent } from "@testing-library/user-event"

// Override render with custom render
export { customRender as render }

/**
 * Helper to create a custom wrapper with specific providers
 * Useful when you need different provider configurations
 */
export const createWrapper = (providers: { withNotifications?: boolean }) => {
  return function Wrapper({ children }: { readonly children: ReactNode }) {
    let content = children

    if (providers.withNotifications !== false) {
      content = <NotificationProvider>{content}</NotificationProvider>
    }

    return <MockI18nProvider>{content}</MockI18nProvider>
  }
}

/**
 * Mock translation function for tests
 * Returns the key as-is, optionally with interpolated params
 */
export const mockT = (key: string, params?: Record<string, string | number>): string => {
  if (params) {
    return Object.entries(params).reduce((str, [k, v]) => str.replace(`{${k}}`, String(v)), key)
  }
  return key
}
