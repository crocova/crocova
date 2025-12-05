import type { Metadata } from "next"
import { Inter, Space_Grotesk } from "next/font/google"

import { ClientBanner } from "@/components/client-banner"
import { ThemeProvider } from "@/components/theme-provider"
import { ToastContainer } from "@/components/ui-v3/molecules/toast-container"
import { AuthProvider } from "@/contexts/auth"
import { NotificationProvider } from "@/contexts/notification"
import { OrganizationProvider } from "@/contexts/organization"
import { locales } from "@/i18n/config"

import "./globals.css"

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})

/* eslint-disable crocova/no-hardcoded-text -- Next.js metadata is static and cannot use hooks */
export const metadata: Metadata = {
  title: "Crocova - AI-Powered Recruitment Platform",
  description:
    "Transform your hiring with AI. Screen CVs, conduct automated video interviews, and schedule the best candidates 75% faster.",
  keywords: [
    "AI recruitment",
    "CV screening",
    "automated interviews",
    "hiring platform",
    "talent acquisition",
  ],
  authors: [{ name: "Crocova" }],
  openGraph: {
    title: "Crocova - AI-Powered Recruitment Platform",
    description:
      "Hire smarter, hire faster with AI-powered CV screening and automated video interviews.",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
}
/* eslint-enable crocova/no-hardcoded-text */

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="font-secondary antialiased">
        <ClientBanner />
        <NotificationProvider>
          <AuthProvider>
            <OrganizationProvider>
              <ThemeProvider>{children}</ThemeProvider>
            </OrganizationProvider>
          </AuthProvider>
          <ToastContainer />
        </NotificationProvider>
      </body>
    </html>
  )
}
