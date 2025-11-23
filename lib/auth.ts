import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import { isAdminWhitelisted } from "@/lib/auth-utils"
import { logUserLogin, logUserCreated, logInvitationAccepted } from "@/lib/audit"
import { sendWelcomeEmail } from "@/lib/email"
import type { UserRole, UserStatus } from "@prisma/client"
import { cookies } from "next/headers"
import { LOCALE_COOKIE_NAME } from "@/lib/cookies"
import { defaultLocale } from "@/i18n/config"

/**
 * Get the current locale from cookies or use default
 * Used in auth callbacks to preserve locale during redirects
 */
async function getLocale(): Promise<string> {
  const cookieStore = await cookies()
  const locale = cookieStore.get(LOCALE_COOKIE_NAME)?.value
  return locale || defaultLocale
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) {
        console.error("[NextAuth] Sign in failed: No email provided")
        return false
      }

      // Get current locale for redirects
      const locale = await getLocale()

      try {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
          include: { invitation: true },
        })

        // Case 1: Existing user - update last login
        if (existingUser) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { lastLoginAt: new Date() },
          })

          // Log the login
          await logUserLogin(existingUser.id, existingUser.email)

          // Check if user is active
          if (existingUser.status !== "ACTIVE") {
            console.error(
              `[NextAuth] Sign in failed: User ${user.email} is not active (status: ${existingUser.status})`
            )
            return `/${locale}/auth/error?error=AccountNotActive`
          }

          return true
        }

        // Case 2: Admin whitelist (bootstrap) - allow signup
        // PrismaAdapter will create the user + account records
        // We'll set the role to ADMIN in the events.signIn callback
        if (isAdminWhitelisted(user.email)) {
          console.log(`[NextAuth] Admin whitelist user signing up: ${user.email}`)
          return true
        }

        // Case 3: Check for pending invitation
        // Get invitation token from cookies (set during accept-invitation flow)
        const invitationToken = account?.access_token // This will be replaced with actual cookie logic

        if (!invitationToken) {
          console.error(`[NextAuth] Sign in failed: No invitation found for ${user.email}`)
          return `/${locale}/auth/error?error=NoInvitation`
        }

        // Find valid invitation
        const invitation = await prisma.invitation.findUnique({
          where: { token: invitationToken as string },
        })

        // Validate invitation
        if (!invitation) {
          console.error(`[NextAuth] Sign in failed: Invalid invitation token`)
          return `/${locale}/auth/error?error=InvalidInvitation`
        }

        if (invitation.email !== user.email) {
          console.error(
            `[NextAuth] Sign in failed: Email mismatch - invitation for ${invitation.email}, signed in with ${user.email}`
          )
          return `/${locale}/auth/error?error=EmailMismatch`
        }

        if (invitation.status !== "PENDING") {
          console.error(
            `[NextAuth] Sign in failed: Invitation already used (status: ${invitation.status})`
          )
          return `/${locale}/auth/error?error=InvitationAlreadyUsed`
        }

        if (invitation.expiresAt < new Date()) {
          console.error(`[NextAuth] Sign in failed: Invitation expired`)
          return `/${locale}/auth/error?error=InvitationExpired`
        }

        // Create user from invitation
        console.log(`[NextAuth] Creating user from invitation: ${user.email}`)

        const newUser = await prisma.user.create({
          data: {
            email: user.email,
            name: user.name,
            image: user.image,
            role: invitation.role,
            status: "ACTIVE",
            emailVerified: new Date(),
            invitationId: invitation.id,
          },
        })

        // Mark invitation as accepted
        await prisma.invitation.update({
          where: { id: invitation.id },
          data: {
            status: "ACCEPTED",
            acceptedAt: new Date(),
          },
        })

        // Log events
        await logUserCreated(newUser.id, newUser.email, newUser.role)
        await logInvitationAccepted(invitation.email, newUser.id)
        await sendWelcomeEmail(newUser.email, newUser.name || "User")

        return true
      } catch (error) {
        console.error("[NextAuth] Sign in error:", error)
        return false
      }
    },

    async session({ session, user }) {
      // Add custom fields to session
      if (session.user) {
        session.user.id = user.id
        session.user.role = user.role as UserRole
        session.user.status = user.status as UserStatus
      }

      return session
    },
  },
  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  events: {
    async createUser({ user }) {
      // This event fires AFTER PrismaAdapter creates the user + account
      // Check if this is an admin whitelist user and update their role
      if (user.email && isAdminWhitelisted(user.email)) {
        console.log(`[NextAuth] Upgrading whitelist user to ADMIN: ${user.email}`)

        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: {
            role: "ADMIN",
            status: "ACTIVE",
          },
        })

        await logUserCreated(updatedUser.id, updatedUser.email, "ADMIN")
        await sendWelcomeEmail(updatedUser.email, updatedUser.name || "Admin")
      }
    },
    async signOut({ session }) {
      if (session?.user) {
        // Log sign out - Note: session might not have full user data
        console.log(`[NextAuth] User signed out`)
      }
    },
  },
})
