"use client"

import React, { createContext, useContext } from "react"

interface ThemeContextType {
  fonts: {
    primary: string // Space Grotesk - for headings, titles, important text
    secondary: string // Inter - for body text, descriptions
  }
}

const ThemeContext = createContext<ThemeContextType>({
  fonts: {
    primary: "font-primary",
    secondary: "font-secondary",
  },
})

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

interface ThemeProviderProps {
  readonly children: React.ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme: ThemeContextType = {
    fonts: {
      primary: "font-primary", // Space Grotesk
      secondary: "font-secondary", // Inter
    },
  }

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
}
