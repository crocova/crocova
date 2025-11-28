import type { Metadata } from "next"
import { Space_Grotesk, Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/contexts/auth"
import { OrganizationProvider } from "@/contexts/organization"
import { ClientBanner } from "@/components/client-banner"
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
        <AuthProvider>
          <OrganizationProvider>
            <ThemeProvider>{children}</ThemeProvider>
          </OrganizationProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
