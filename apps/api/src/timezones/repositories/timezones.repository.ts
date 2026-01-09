import { Injectable } from "@nestjs/common"
import { Timezone } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

@Injectable()
export class TimezonesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Timezone[]> {
    return this.prisma.timezone.findMany({
      orderBy: [{ region: "asc" }, { utcOffset: "asc" }, { label: "asc" }],
    })
  }

  async getUtcTimezone(): Promise<Timezone> {
    const utc = await this.prisma.timezone.findUnique({
      where: { code: "UTC" },
    })
    if (!utc) {
      throw new Error("UTC timezone not found in database")
    }
    return utc
  }
}
