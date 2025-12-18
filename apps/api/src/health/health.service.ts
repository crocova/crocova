import * as os from "os"

import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { HealthRepository } from "./repositories/health.repository"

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
    @Inject(getLoggerToken(HealthService.name))
    private readonly logger: CrocovaLogger,
    private readonly healthRepository: HealthRepository,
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

    // Check database connectivity via repository
    const dbConnected = await this.healthRepository.checkDatabaseConnection()
    if (dbConnected) {
      services.push("database")
    } else {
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

    // Database health check via repository
    const dbHealth = await this.healthRepository.getDatabaseHealth()

    // Determine overall health status
    let overallStatus: "healthy" | "unhealthy" | "degraded" = "healthy"
    if (dbHealth.status === "error") {
      overallStatus = "unhealthy"
      this.logger.error("Health check unhealthy", {
        dbStatus: dbHealth.status,
        error: dbHealth.error,
      })
    } else if (dbHealth.responseTimeMs && dbHealth.responseTimeMs > 1000) {
      overallStatus = "degraded"
      this.logger.warn("Health check degraded", { dbResponseTime: dbHealth.responseTimeMs })
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: this.getUptime(),
      version: this.configService.get<string>("app.version"),
      environment: this.configService.get<string>("server.nodeEnv"),
      services: {
        database: {
          status: dbHealth.status,
          responseTime: dbHealth.responseTimeMs,
          error: dbHealth.error,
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
