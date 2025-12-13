import * as crypto from "crypto"

import { Injectable } from "@nestjs/common"
import { Session } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { SessionDto } from "../dtos"

@Injectable()
export class SessionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(session: Session): SessionDto {
    return plainToInstance(SessionDto, session, { excludeExtraneousValues: true })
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

  async delete(sessionToken: string): Promise<void> {
    await this.prisma.session
      .delete({
        where: { sessionToken },
      })
      .catch(() => {
        // Ignore if session doesn't exist
      })
  }
}
