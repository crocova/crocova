import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { SessionDto } from "../dtos"
import { SessionsRepository } from "../repositories/sessions.repository"

@Injectable()
export class SessionsService {
  constructor(
    @Inject(getLoggerToken(SessionsService.name))
    private readonly logger: CrocovaLogger,
    private readonly sessionsRepository: SessionsRepository
  ) {}

  async create(userId: string, expiresAt?: Date): Promise<SessionDto> {
    if (!expiresAt) {
      expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 30) // 30 days default
    }

    this.logger.log("Session created", { userId })
    return this.sessionsRepository.create(userId, expiresAt)
  }

  async delete(sessionToken: string): Promise<void> {
    this.logger.log("Session deleted", { sessionToken: sessionToken.substring(0, 8) + "..." })
    await this.sessionsRepository.delete(sessionToken)
  }
}
