import { Injectable } from "@nestjs/common"

import { SessionDto } from "../dtos"
import { SessionsRepository } from "../repositories/sessions.repository"

@Injectable()
export class SessionsService {
  constructor(private readonly sessionsRepository: SessionsRepository) {}

  async create(userId: string, expiresAt?: Date): Promise<SessionDto> {
    if (!expiresAt) {
      expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 30) // 30 days default
    }

    return this.sessionsRepository.create(userId, expiresAt)
  }

  async delete(sessionToken: string): Promise<void> {
    await this.sessionsRepository.delete(sessionToken)
  }
}
