import { Injectable } from "@nestjs/common"

import { SessionDto, SessionWithUserDto } from "../dtos"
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

  async findByToken(sessionToken: string): Promise<SessionWithUserDto | null> {
    return this.sessionsRepository.findByToken(sessionToken)
  }

  async validate(sessionToken: string): Promise<SessionWithUserDto | null> {
    const session = await this.findByToken(sessionToken)

    if (!session) {
      return null
    }

    if (session.expires < new Date()) {
      await this.delete(sessionToken)
      return null
    }

    // Extend session expiry on activity
    const newExpiry = new Date()
    newExpiry.setDate(newExpiry.getDate() + 30)

    return this.sessionsRepository.updateExpiry(sessionToken, newExpiry)
  }

  async delete(sessionToken: string): Promise<void> {
    await this.sessionsRepository.delete(sessionToken)
  }

  async deleteAllForUser(userId: string): Promise<void> {
    await this.sessionsRepository.deleteAllForUser(userId)
  }

  async cleanupExpired(): Promise<number> {
    return this.sessionsRepository.cleanupExpired()
  }
}
