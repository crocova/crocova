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

  async logSignIn(data: {
    userId?: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    this.logger.log("User sign-in", { userId: data.userId, email: data.email })
    return this.authEventsRepository.create({
      action: AuthEventAction.USER_SIGN_IN,
      ...data,
    })
  }

  async logSignOut(data: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    this.logger.log("User sign-out", { userId: data.userId })
    return this.authEventsRepository.create({
      action: AuthEventAction.USER_SIGN_OUT,
      ...data,
    })
  }

  async logTokenRefresh(data: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    this.logger.log("Token refreshed", { userId: data.userId })
    return this.authEventsRepository.create({
      action: AuthEventAction.TOKEN_REFRESHED,
      ...data,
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
