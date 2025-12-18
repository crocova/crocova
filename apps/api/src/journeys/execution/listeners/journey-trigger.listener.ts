import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { JourneyTriggerType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JourneysRepository } from "../../repositories/journeys.repository"
import { ApplicationCreatedEvent, DomainEventNames } from "../events/domain-events"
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
  constructor(
    @Inject(getLoggerToken(JourneyTriggerListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeysRepository: JourneysRepository,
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
      const journeys = await this.journeysRepository.findTriggerableJourneys(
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
      await Promise.allSettled(
        journeys.map((journey) =>
          this.journeyExecutionService.startExecution({
            journeyId: journey.id,
            applicationId: event.applicationId,
            organizationId: event.organizationId,
            triggeredById: undefined,
          })
        )
      )
    } catch (error) {
      this.logger.error(
        `Failed to process APPLICATION_RECEIVED trigger: ${error instanceof Error ? error.message : String(error)}`,
        { applicationId: event.applicationId }
      )
    }
  }
}
