import { Injectable, Logger } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { JourneyStatus, JourneyTriggerType } from "@prisma/client"

import { PrismaService } from "../../../prisma/prisma.service"
import {
  ApplicationCreatedEvent,
  ApplicationStatusChangedEvent,
  DomainEventNames,
} from "../events/domain-events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Event listener for domain events that can trigger journey executions.
 *
 * Responsibilities:
 * 1. Listen for application lifecycle events
 * 2. Find matching active journeys based on trigger type and job posting
 * 3. Prevent duplicate executions for same journey+application
 * 4. Start journey executions
 *
 * Follows Single Responsibility Principle - only handles event-to-execution bridging
 */
@Injectable()
export class JourneyTriggerListener {
  private readonly logger = new Logger(JourneyTriggerListener.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  /**
   * Handle application created events
   * Triggers journeys with triggerType: APPLICATION_RECEIVED
   */
  @OnEvent(DomainEventNames.APPLICATION_CREATED)
  async handleApplicationCreated(event: ApplicationCreatedEvent): Promise<void> {
    this.logger.log("Handling application created event", {
      applicationId: event.applicationId,
      jobPostingId: event.jobPostingId,
      organizationId: event.organizationId,
    })

    try {
      // Find active journeys that should be triggered
      const journeys = await this.findTriggerableJourneys(
        event.organizationId,
        JourneyTriggerType.APPLICATION_RECEIVED,
        event.jobPostingId
      )

      this.logger.log(
        `Found ${journeys.length} journey(s) to trigger for application ${event.applicationId.slice(0, 8)}...`,
        {
          journeys: journeys.map((j) => `"${j.name}" (${j.id.slice(0, 8)}...)`),
          trigger: "APPLICATION_RECEIVED",
        }
      )

      // Start executions for each matching journey (in parallel)
      // Note: triggeredById is undefined for auto-triggered journeys (applicantId is not a User)
      const results = await Promise.allSettled(
        journeys.map((journey) =>
          this.startExecutionIfNotExists(
            journey.id,
            event.applicationId,
            event.organizationId,
            undefined // Auto-triggered by application creation, not by a user
          )
        )
      )

      // Log results with error details
      const succeeded = results.filter((r) => r.status === "fulfilled").length
      const failures = results
        .filter((r): r is PromiseRejectedResult => r.status === "rejected")
        .map((r) => (r.reason instanceof Error ? r.reason.message : String(r.reason)))

      if (failures.length > 0) {
        this.logger.warn(
          `Journey triggers: ${succeeded} succeeded, ${failures.length} failed for application ${event.applicationId.slice(0, 8)}...`,
          { errors: failures }
        )
      } else if (succeeded > 0) {
        this.logger.log(
          `Successfully triggered ${succeeded} journey(s) for application ${event.applicationId.slice(0, 8)}...`
        )
      }
    } catch (error) {
      this.logger.error(
        `Failed to process APPLICATION_RECEIVED trigger: ${error instanceof Error ? error.message : String(error)}`,
        { applicationId: event.applicationId }
      )
    }
  }

  /**
   * Handle application status changed events
   * Triggers journeys with triggerType: APPLICATION_STATUS_CHANGED
   */
  @OnEvent(DomainEventNames.APPLICATION_STATUS_CHANGED)
  async handleApplicationStatusChanged(event: ApplicationStatusChangedEvent): Promise<void> {
    this.logger.log("Handling application status changed event", {
      applicationId: event.applicationId,
      previousStatus: event.previousStatus,
      newStatus: event.newStatus,
      organizationId: event.organizationId,
    })

    try {
      // Find active journeys that should be triggered
      const journeys = await this.findTriggerableJourneys(
        event.organizationId,
        JourneyTriggerType.APPLICATION_STATUS_CHANGED,
        event.jobPostingId
      )

      // Filter journeys by status change conditions in triggerConfig
      const matchingJourneys = journeys.filter((journey) =>
        this.matchesStatusChangeConditions(
          journey.triggerConfig,
          event.previousStatus,
          event.newStatus
        )
      )

      this.logger.log(
        `Found ${matchingJourneys.length} journey(s) to trigger for application ${event.applicationId.slice(0, 8)}...`,
        {
          journeys: matchingJourneys.map((j) => `"${j.name}" (${j.id.slice(0, 8)}...)`),
          trigger: "APPLICATION_STATUS_CHANGED",
          statusChange: `${event.previousStatus} → ${event.newStatus}`,
        }
      )

      // Start executions for each matching journey (in parallel)
      const results = await Promise.allSettled(
        matchingJourneys.map((journey) =>
          this.startExecutionIfNotExists(
            journey.id,
            event.applicationId,
            event.organizationId,
            event.changedBy
          )
        )
      )

      // Log results with error details
      const succeeded = results.filter((r) => r.status === "fulfilled").length
      const failures = results
        .filter((r): r is PromiseRejectedResult => r.status === "rejected")
        .map((r) => (r.reason instanceof Error ? r.reason.message : String(r.reason)))

      if (failures.length > 0) {
        this.logger.warn(
          `Journey triggers: ${succeeded} succeeded, ${failures.length} failed for application ${event.applicationId.slice(0, 8)}...`,
          { errors: failures }
        )
      } else if (succeeded > 0) {
        this.logger.log(
          `Successfully triggered ${succeeded} journey(s) for application ${event.applicationId.slice(0, 8)}...`
        )
      }
    } catch (error) {
      this.logger.error(
        `Failed to process APPLICATION_STATUS_CHANGED trigger: ${error instanceof Error ? error.message : String(error)}`,
        { applicationId: event.applicationId }
      )
    }
  }

  /**
   * Find active journeys that can be triggered for a given organization, trigger type, and job posting
   */
  private async findTriggerableJourneys(
    organizationId: string,
    triggerType: JourneyTriggerType,
    jobPostingId?: string
  ): Promise<Array<{ id: string; name: string; triggerConfig: unknown }>> {
    // Build query conditions
    const whereConditions: {
      organizationId: string
      status: JourneyStatus
      triggerType: JourneyTriggerType
      deletedAt: null
      OR?: Array<
        | { jobPostings: { some: { jobPostingId: string } } }
        | { jobPostings: { none: Record<string, never> } }
      >
    } = {
      organizationId,
      status: JourneyStatus.ACTIVE,
      triggerType,
      deletedAt: null,
    }

    // If job posting ID provided, filter by journeys linked to that posting
    // or journeys with no job posting links (apply to all)
    if (jobPostingId) {
      whereConditions.OR = [
        { jobPostings: { some: { jobPostingId } } },
        { jobPostings: { none: {} } }, // No job posting links = applies to all
      ]
    }

    return this.prisma.journey.findMany({
      where: whereConditions,
      select: {
        id: true,
        name: true,
        triggerConfig: true,
      },
    })
  }

  /**
   * Start a journey execution if one doesn't already exist for the journey+application combo
   */
  private async startExecutionIfNotExists(
    journeyId: string,
    applicationId: string,
    organizationId: string,
    triggeredById?: string
  ): Promise<void> {
    try {
      await this.journeyExecutionService.startExecution({
        journeyId,
        applicationId,
        organizationId,
        triggeredById,
      })
    } catch (error) {
      // Check if it's a duplicate execution error (expected in some cases)
      if (
        error instanceof Error &&
        (error.message.includes("already being processed") ||
          error.message.includes("already exists"))
      ) {
        this.logger.debug("Skipping duplicate execution", {
          journeyId,
          applicationId,
        })
        return
      }

      // Re-throw other errors
      throw error
    }
  }

  /**
   * Check if status change matches the journey's trigger conditions
   */
  private matchesStatusChangeConditions(
    triggerConfig: unknown,
    previousStatus: string,
    newStatus: string
  ): boolean {
    // If no trigger config, match all status changes
    if (!triggerConfig || typeof triggerConfig !== "object") {
      return true
    }

    const config = triggerConfig as Record<string, unknown>

    // Check targetStatuses - if specified, newStatus must be in the list
    const targetStatuses = config.targetStatuses
    if (Array.isArray(targetStatuses) && targetStatuses.length > 0) {
      if (!targetStatuses.includes(newStatus)) {
        return false
      }
    }

    // Check excludeStatuses - if specified, newStatus must not be in the list
    const excludeStatuses = config.excludeStatuses
    if (Array.isArray(excludeStatuses) && excludeStatuses.length > 0) {
      if (excludeStatuses.includes(newStatus)) {
        return false
      }
    }

    // Check fromStatuses - if specified, previousStatus must be in the list
    const fromStatuses = config.fromStatuses
    if (Array.isArray(fromStatuses) && fromStatuses.length > 0) {
      if (!fromStatuses.includes(previousStatus)) {
        return false
      }
    }

    return true
  }
}
