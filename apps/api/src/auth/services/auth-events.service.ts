import { Inject, Injectable } from "@nestjs/common"
import { AuthEventAction } from "@prisma/client"
import { Request } from "express"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AuthEventDto } from "../dtos"
import { AuthEventsRepository } from "../repositories/auth-events.repository"

@Injectable()
export class AuthEventsService {
  constructor(
    @Inject(getLoggerToken(AuthEventsService.name))
    private readonly logger: CrocovaLogger,
    private readonly authEventsRepository: AuthEventsRepository
  ) {}

  // Helper to redact email for logging
  private redactEmail(email?: string): string {
    if (!email) return "***"
    const [local, domain] = email.split("@")
    if (!domain) return "***"
    return `${local[0] || ""}***@${domain}`
  }

  // Helper to redact UUID - show only last segment
  private redactId(id?: string): string {
    if (!id) return "***"
    const parts = id.split("-")
    return parts.length > 1 ? `***-${parts[parts.length - 1]}` : id.slice(-8)
  }

  async logSignIn(data: {
    userId?: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    const event = await this.authEventsRepository.create({
      action: AuthEventAction.USER_SIGN_IN,
      ...data,
    })
    this.logger.log("User sign-in", {
      userId: this.redactId(data.userId),
      email: this.redactEmail(data.email),
    })
    return event
  }

  async logSignOut(data: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    const event = await this.authEventsRepository.create({
      action: AuthEventAction.USER_SIGN_OUT,
      ...data,
    })
    this.logger.log("User sign-out", { userId: this.redactId(data.userId) })
    return event
  }

  async logTokenRefresh(data: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    const event = await this.authEventsRepository.create({
      action: AuthEventAction.TOKEN_REFRESHED,
      ...data,
    })
    this.logger.log("Token refreshed", { userId: this.redactId(data.userId) })
    return event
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
