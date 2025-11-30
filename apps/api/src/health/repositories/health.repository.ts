import { Injectable } from "@nestjs/common"

import { PrismaService } from "../../prisma/prisma.service"

export interface DatabaseHealthResult {
  status: "connected" | "disconnected" | "error"
  responseTimeMs?: number
  error?: string
}

@Injectable()
export class HealthRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Check database connectivity with a simple query
   * Returns true if database is accessible
   */
  async checkDatabaseConnection(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`
      return true
    } catch {
      return false
    }
  }

  /**
   * Get detailed database health metrics including response time
   */
  async getDatabaseHealth(): Promise<DatabaseHealthResult> {
    try {
      const startTime = Date.now()
      await this.prisma.$queryRaw`SELECT 1`
      const responseTimeMs = Date.now() - startTime

      return {
        status: "connected",
        responseTimeMs,
      }
    } catch (error) {
      return {
        status: "error",
        error: error instanceof Error ? error.message : "Unknown database error",
      }
    }
  }
}
