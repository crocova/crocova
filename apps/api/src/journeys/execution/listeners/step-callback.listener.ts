import { Inject, Injectable } from "@nestjs/common"
import { EventEmitter2, OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import {
  JourneyExecutionEventNames,
  JourneyStepCallbackReceivedEvent,
  JourneyStepReadyForReviewEvent,
} from "../events/journey-execution.events"

/**
 * Listener for JourneyStepCallbackReceivedEvent
 * Handles async callbacks from external systems (e.g., candidate booking an interview).
 *
 * When a callback is received:
 * 1. Finds the WAITING step execution by callbackId
 * 2. Updates the step output with callback data
 * 3. Marks the step for human review (requiresHumanReview: true)
 * 4. Emits JourneyStepReadyForReviewEvent to notify reviewers
 *
 * The step remains in WAITING status until a recruiter approves/rejects.
 */
@Injectable()
export class StepCallbackListener {
  constructor(
    @Inject(getLoggerToken(StepCallbackListener.name))
    private readonly logger: CrocovaLogger,
    private readonly stepExecutionsRepository: StepExecutionsRepository,
    private readonly eventEmitter: EventEmitter2
  ) {}

  @OnEvent(JourneyExecutionEventNames.STEP_CALLBACK_RECEIVED)
  async handle(event: JourneyStepCallbackReceivedEvent): Promise<void> {
    this.logger.log("Processing async step callback", {
      callbackId: event.callbackId,
      callbackType: event.callbackType,
    })

    try {
      // Find the waiting step execution by callback ID
      const stepExecution = await this.stepExecutionsRepository.findWaitingByCallbackId(
        event.callbackId
      )

      if (!stepExecution) {
        this.logger.warn("No waiting step execution found for callback", {
          callbackId: event.callbackId,
          callbackType: event.callbackType,
        })
        return
      }

      this.logger.log("Found waiting step execution for callback", {
        stepExecutionId: stepExecution.id,
        executionId: stepExecution.executionId,
        stepId: stepExecution.stepId,
        stepType: stepExecution.step.type,
      })

      // Process based on callback type
      if (event.callbackType === "INTERVIEW_BOOKED") {
        await this.handleInterviewBooked(stepExecution, event.payload)
      } else {
        this.logger.warn("Unknown callback type", {
          callbackType: event.callbackType,
          callbackId: event.callbackId,
        })
      }
    } catch (error) {
      this.logger.error("Failed to process callback", {
        error: error instanceof Error ? error.message : String(error),
        callbackId: event.callbackId,
        callbackType: event.callbackType,
      })
    }
  }

  /**
   * Handle interview booking callback
   * Updates the step output with booking details and marks for human review
   */
  private async handleInterviewBooked(
    stepExecution: {
      id: string
      executionId: string
      stepId: string
      output: unknown
      step: { id: string; name: string; type: string; config: unknown }
      execution: { journeyId: string }
    },
    payload: Record<string, unknown>
  ): Promise<void> {
    const currentOutput = (stepExecution.output as Record<string, unknown>) || {}

    // Update output with booking details and mark for human review
    const updatedOutput = {
      ...currentOutput,
      bookingStatus: "BOOKED",
      scheduledAt: payload.scheduledAt,
      scheduledTimezone: payload.timezone,
      meetingLink: payload.meetingLink,
      bookedAt: new Date().toISOString(),
      requiresHumanReview: true, // KEY: Keeps step in WAITING for recruiter approval
    }

    // Update step execution output (keeps WAITING status)
    await this.stepExecutionsRepository.updateOutput(stepExecution.id, updatedOutput)

    this.logger.log("Interview booked - step now awaiting human review", {
      stepExecutionId: stepExecution.id,
      scheduledAt: payload.scheduledAt,
      candidateEmail: payload.candidateEmail,
    })

    // Emit event to notify reviewers (triggers confirmation email via notification dispatch)
    this.eventEmitter.emit(
      JourneyStepReadyForReviewEvent.eventName,
      new JourneyStepReadyForReviewEvent(
        stepExecution.id,
        stepExecution.executionId,
        stepExecution.stepId,
        stepExecution.execution.journeyId,
        updatedOutput
      )
    )
  }
}
