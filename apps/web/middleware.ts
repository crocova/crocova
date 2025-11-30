import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { getServerLocaleCookie, setServerLocaleCookie } from "@/lib/cookies"

import { defaultLocale, locales } from "./i18n/config"

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // 1. LOCALE HANDLING
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (!pathnameHasLocale) {
    // Check cookie for saved locale preference
    const cookieLocale = getServerLocaleCookie(request)
    const isValidCookieLocale =
      cookieLocale && locales.includes(cookieLocale as (typeof locales)[number])

    // Use cookie locale if valid, otherwise use default locale
    const locale = isValidCookieLocale ? cookieLocale : defaultLocale

    console.log(
      `[Middleware] No locale in URL, using ${locale} from ${isValidCookieLocale ? "cookie" : "default"}`
    )

    request.nextUrl.pathname = `/${locale}${pathname}`
    return NextResponse.redirect(request.nextUrl)
  }

  // 2. EXTRACT LOCALE
  const locale = pathname.split("/")[1] as string

  // 3. ENSURE LOCALE COOKIE IS SET
  const response = NextResponse.next()
  const cookieLocale = getServerLocaleCookie(request)

  // If no cookie or cookie doesn't match current locale, update it
  if (!cookieLocale || cookieLocale !== locale) {
    setServerLocaleCookie(response, locale)
    console.log(`[Middleware] Setting locale cookie: ${locale}`)
  }

  return response
}

export const config = {
  matcher: [
    // Skip all internal paths (_next), API routes, and static files
    "/((?!_next|api|.*\\..*|favicon.ico).*)",
  ],
}

// Use Node.js runtime for middleware (required for crypto module in auth-utils)
export const runtime = "nodejs"
