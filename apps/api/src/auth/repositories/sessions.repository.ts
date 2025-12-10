import * as crypto from "crypto"

import { Injectable } from "@nestjs/common"
import { Session } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos"
import { PrismaService } from "../../prisma/prisma.service"
import { SessionDto, SessionWithUserDto } from "../dtos"

type SessionWithUser = Session & {
  user: { id: string; name: string | null; email: string; image: string | null }
}

@Injectable()
export class SessionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(session: Session): SessionDto {
    return plainToInstance(SessionDto, session, { excludeExtraneousValues: true })
  }

  private toWithUserDto(session: SessionWithUser): SessionWithUserDto {
    return plainToInstance(
      SessionWithUserDto,
      {
        ...session,
        user: plainToInstance(UserSummaryDto, session.user, { excludeExtraneousValues: true }),
      },
      { excludeExtraneousValues: true }
    )
  }

  async create(userId: string, expiresAt: Date): Promise<SessionDto> {
    const sessionToken = crypto.randomBytes(32).toString("hex")

    const session = await this.prisma.session.create({
      data: {
        sessionToken,
        userId,
        expires: expiresAt,
      },
    })

    return this.toDto(session)
  }

  async findByToken(sessionToken: string): Promise<SessionWithUserDto | null> {
    const session = await this.prisma.session.findUnique({
      where: { sessionToken },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    if (!session) return null

    return this.toWithUserDto(session)
  }

  async updateExpiry(sessionToken: string, newExpiry: Date): Promise<SessionWithUserDto> {
    const session = await this.prisma.session.update({
      where: { sessionToken },
      data: { expires: newExpiry },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    return this.toWithUserDto(session)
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
