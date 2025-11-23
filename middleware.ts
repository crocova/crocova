import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { locales, defaultLocale } from "./i18n/config"
import { getServerLocaleCookie, setServerLocaleCookie } from "@/lib/cookies"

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

  // 3. AUTH PAGE REDIRECTS
  // Redirect authenticated users away from auth pages to dashboard
  const isAuthPage =
    pathname.startsWith(`/${locale}/auth/signin`) ||
    pathname.startsWith(`/${locale}/auth/error`) ||
    pathname.startsWith(`/${locale}/auth/unauthorized`) ||
    pathname.startsWith(`/${locale}/auth/accept-invitation`)

  if (isAuthPage) {
    const session = await auth()

    // If user is authenticated and active, redirect to dashboard
    if (session?.user && session.user.status === "ACTIVE") {
      console.log(`[Middleware] Authenticated user accessing ${pathname}, redirecting to dashboard`)
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url))
    }
  }

  // 4. PROTECTED ROUTE AUTHENTICATION
  // Protected routes - require authentication
  const isProtectedRoute = pathname.startsWith(`/${locale}/dashboard`)

  if (isProtectedRoute) {
    // Check authentication
    const session = await auth()

    if (!session?.user) {
      // Not authenticated - redirect to signin
      console.log(`[Middleware] Unauthenticated access to ${pathname}, redirecting to signin`)
      const signinUrl = new URL(`/${locale}/auth/signin`, request.url)
      signinUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(signinUrl)
    }

    // Check if user is active
    if (session.user.status !== "ACTIVE") {
      console.log(`[Middleware] Inactive user trying to access ${pathname}`)
      return NextResponse.redirect(new URL(`/${locale}/auth/unauthorized`, request.url))
    }

    // Admin-only routes
    const isAdminRoute =
      pathname.includes("/dashboard/users") || pathname.includes("/dashboard/invitations")

    if (isAdminRoute && session.user.role !== "ADMIN") {
      console.log(`[Middleware] Non-admin user trying to access admin route ${pathname}`)
      return NextResponse.redirect(new URL(`/${locale}/auth/unauthorized`, request.url))
    }
  }

  // 5. ENSURE LOCALE COOKIE IS SET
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
