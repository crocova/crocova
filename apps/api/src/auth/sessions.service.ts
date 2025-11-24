import { Injectable } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { Session } from "@prisma/client"
import * as crypto from "crypto"

@Injectable()
export class SessionsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, expiresAt?: Date): Promise<Session> {
    const sessionToken = crypto.randomBytes(32).toString("hex")

    if (!expiresAt) {
      expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 30) // 30 days default
    }

    return this.prisma.session.create({
      data: {
        sessionToken,
        userId,
        expires: expiresAt,
      },
    })
  }

  async findByToken(sessionToken: string): Promise<Session | null> {
    return this.prisma.session.findUnique({
      where: { sessionToken },
      include: {
        user: true,
      },
    })
  }

  async validate(sessionToken: string): Promise<Session | null> {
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

    return this.prisma.session.update({
      where: { sessionToken },
      data: { expires: newExpiry },
    })
  }

  async delete(sessionToken: string): Promise<void> {
    await this.prisma.session
      .delete({
        where: { sessionToken },
      })
      .catch(() => {
        // Ignore if session doesn't exist
      })
  }

  async deleteAllForUser(userId: string): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { userId },
    })
  }

  async cleanupExpired(): Promise<number> {
    const result = await this.prisma.session.deleteMany({
      where: {
        expires: {
          lt: new Date(),
        },
      },
    })
    return result.count
  }
}
