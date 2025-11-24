import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PrismaService } from "../prisma/prisma.service"
import * as os from "os"

export interface HealthCheckResult {
  status: "healthy" | "unhealthy" | "degraded"
  timestamp: string
  uptime: number
  version?: string
  environment?: string
}

export interface DetailedHealthCheckResult extends HealthCheckResult {
  services: {
    database: {
      status: "connected" | "disconnected" | "error"
      responseTime?: number
      error?: string
    }
    memory: {
      used: string
      free: string
      total: string
      percentage: number
    }
    api: {
      status: "running"
      port: number
      pid: number
    }
  }
}

@Injectable()
export class HealthService {
  private readonly startTime: Date

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {
    this.startTime = new Date()
  }

  /**
   * Basic health check for ALB
   * Returns 200 OK with minimal response
   */
  async check(): Promise<HealthCheckResult> {
    return {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: this.getUptime(),
      version: this.configService.get<string>("app.version"),
      environment: this.configService.get<string>("server.nodeEnv"),
    }
  }

  /**
   * Liveness probe - checks if the application is running
   * Used by Kubernetes or monitoring systems
   */
  async checkLiveness(): Promise<{ status: string; uptime: number }> {
    return {
      status: "alive",
      uptime: this.getUptime(),
    }
  }

  /**
   * Readiness probe - checks if the application is ready to accept traffic
   * Includes database connectivity check
   */
  async checkReadiness(): Promise<{ ready: boolean; services: string[] }> {
    const services: string[] = []
    let isReady = true

    // Check database connectivity
    try {
      await this.prisma.$queryRaw`SELECT 1`
      services.push("database")
    } catch {
      isReady = false
    }

    // Check if API is running
    if (process.pid) {
      services.push("api")
    }

    return {
      ready: isReady,
      services,
    }
  }

  /**
   * Detailed health check with comprehensive system information
   * Useful for debugging and monitoring dashboards
   */
  async checkDetailed(): Promise<DetailedHealthCheckResult> {
    const totalMemory = os.totalmem()
    const freeMemory = os.freemem()
    const usedMemory = totalMemory - freeMemory

    // Database health check with response time
    let dbStatus: "connected" | "disconnected" | "error" = "disconnected"
    let dbResponseTime: number | undefined
    let dbError: string | undefined

    try {
      const startTime = Date.now()
      await this.prisma.$queryRaw`SELECT 1`
      dbResponseTime = Date.now() - startTime
      dbStatus = "connected"
    } catch (error) {
      dbStatus = "error"
      dbError = error instanceof Error ? error.message : "Unknown database error"
    }

    // Determine overall health status
    let overallStatus: "healthy" | "unhealthy" | "degraded" = "healthy"
    if (dbStatus === "error") {
      overallStatus = "unhealthy"
    } else if (dbResponseTime && dbResponseTime > 1000) {
      overallStatus = "degraded"
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: this.getUptime(),
      version: this.configService.get<string>("app.version"),
      environment: this.configService.get<string>("server.nodeEnv"),
      services: {
        database: {
          status: dbStatus,
          responseTime: dbResponseTime,
          error: dbError,
        },
        memory: {
          used: this.formatBytes(usedMemory),
          free: this.formatBytes(freeMemory),
          total: this.formatBytes(totalMemory),
          percentage: Math.round((usedMemory / totalMemory) * 100),
        },
        api: {
          status: "running",
          port: this.configService.get<number>("server.port"),
          pid: process.pid,
        },
      },
    }
  }

  /**
   * Calculate uptime in seconds
   */
  private getUptime(): number {
    const now = new Date()
    const uptimeMs = now.getTime() - this.startTime.getTime()
    return Math.floor(uptimeMs / 1000)
  }

  /**
   * Format bytes to human-readable format
   */
  private formatBytes(bytes: number): string {
    const sizes = ["Bytes", "KB", "MB", "GB"]
    if (bytes === 0) return "0 Bytes"
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]
  }
}
