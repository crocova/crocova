import { Injectable } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuthEventAction, Prisma } from "@prisma/client"
import { Request } from "express"

@Injectable()
export class AuthEventsService {
  constructor(private prisma: PrismaService) {}

  async logSignIn(data: {
    userId?: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }) {
    return this.prisma.auth_events.create({
      data: {
        action: AuthEventAction.USER_SIGN_IN,
        user_id: data.userId,
        email: data.email,
        ip_address: data.ipAddress,
        user_agent: data.userAgent,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })
  }

  async logSignOut(data: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }) {
    return this.prisma.auth_events.create({
      data: {
        action: AuthEventAction.USER_SIGN_OUT,
        user_id: data.userId,
        email: data.email,
        ip_address: data.ipAddress,
        user_agent: data.userAgent,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })
  }

  async logTokenRefresh(data: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }) {
    return this.prisma.auth_events.create({
      data: {
        action: AuthEventAction.TOKEN_REFRESHED,
        user_id: data.userId,
        email: data.email,
        ip_address: data.ipAddress,
        user_agent: data.userAgent,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })
  }

  async findByUser(userId: string, limit: number = 100) {
    return this.prisma.auth_events.findMany({
      where: { user_id: userId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }

  async findByEmail(email: string, limit: number = 100) {
    return this.prisma.auth_events.findMany({
      where: { email },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }

  getRequestInfo(request: Request): {
    ipAddress: string | null
    userAgent: string | null
  } {
    return {
      ipAddress:
        request.ip ||
        (typeof request.headers?.["x-forwarded-for"] === "string"
          ? request.headers["x-forwarded-for"].split(",")[0]
          : Array.isArray(request.headers?.["x-forwarded-for"])
            ? request.headers["x-forwarded-for"][0]
            : undefined) ||
        request.connection?.remoteAddress ||
        null,
      userAgent: request.headers?.["user-agent"] || null,
    }
  }
}
