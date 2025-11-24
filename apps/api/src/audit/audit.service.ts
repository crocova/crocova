import { Injectable } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuditLog, Prisma, AuditAction } from "@prisma/client"
import { Request } from "express"

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(data: {
    action: string // Accept any action string for flexibility
    userId?: string | null
    targetId?: string | null
    targetType?: string | null
    metadata?: Record<string, unknown>
    ipAddress?: string | null
    userAgent?: string | null
    email?: string | null
  }): Promise<AuditLog> {
    // Map custom actions to Prisma enum values
    let mappedAction: AuditAction
    switch (data.action) {
      case "USER_SIGN_IN":
        mappedAction = "USER_LOGIN"
        break
      case "USER_SIGN_OUT":
        mappedAction = "USER_LOGOUT"
        break
      case "TOKEN_REFRESHED":
        mappedAction = "USER_LOGIN" // Use USER_LOGIN for token refresh
        break
      default:
        // Try to use the action as-is if it's a valid enum value
        mappedAction = data.action as AuditAction
    }

    // Store targetId and targetType in metadata
    const metadata = {
      ...data.metadata,
      targetId: data.targetId,
      targetType: data.targetType,
    }

    return this.prisma.auditLog.create({
      data: {
        action: mappedAction,
        userId: data.userId,
        email: data.email,
        metadata,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        updated_at: new Date(),
      },
    })
  }

  async findAll(params?: {
    skip?: number
    take?: number
    where?: Prisma.AuditLogWhereInput
    orderBy?: Prisma.AuditLogOrderByWithRelationInput
  }): Promise<AuditLog[]> {
    const { skip, take, where, orderBy } = params || {}

    return this.prisma.auditLog.findMany({
      skip,
      take,
      where,
      orderBy: orderBy || { createdAt: "desc" },
    })
  }

  async findByUserId(userId: string, limit?: number): Promise<AuditLog[]> {
    return this.prisma.auditLog.findMany({
      where: { userId },
      take: limit || 100,
      orderBy: { createdAt: "desc" },
    })
  }

  async findByAction(action: AuditAction, limit?: number): Promise<AuditLog[]> {
    return this.prisma.auditLog.findMany({
      where: { action },
      take: limit || 100,
      orderBy: { createdAt: "desc" },
    })
  }

  async cleanOldLogs(daysToKeep: number = 90): Promise<number> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

    const result = await this.prisma.auditLog.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    })

    return result.count
  }

  // Helper method to extract request info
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
