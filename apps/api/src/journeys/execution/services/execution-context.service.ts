import { Injectable, Logger } from "@nestjs/common"

/**
 * Service for managing execution context throughout a journey
 * Handles context accumulation, merging step outputs, and providing
 * context snapshots for step execution.
 *
 * Follows Single Responsibility Principle - only manages execution context
 */
@Injectable()
export class ExecutionContextService {
  private readonly logger = new Logger(ExecutionContextService.name)

  /**
   * Create initial context from trigger event data
   *
   * @param triggerData - Data from the triggering event
   * @param applicationData - Application being processed
   * @returns Initial execution context
   */
  createInitialContext(
    triggerData: Record<string, unknown>,
    applicationData: {
      id: string
      applicantId: string
      jobPostingId: string
      organizationId: string
      status: string
      resumeUrl?: string
      formResponses: Record<string, unknown>
    }
  ): Record<string, unknown> {
    return {
      // Trigger information
      trigger: {
        ...triggerData,
        triggeredAt: new Date().toISOString(),
      },
      // Application information (convenience access)
      application: {
        id: applicationData.id,
        applicantId: applicationData.applicantId,
        jobPostingId: applicationData.jobPostingId,
        organizationId: applicationData.organizationId,
        status: applicationData.status,
        resumeUrl: applicationData.resumeUrl,
        formResponses: applicationData.formResponses,
      },
      // Step outputs will be accumulated here
      steps: {},
    }
  }

  /**
   * Merge step output into the execution context
   * Creates a new context object (immutable pattern)
   *
   * @param currentContext - Current execution context
   * @param stepId - ID of the completed step
   * @param stepName - Name of the completed step
   * @param output - Output from the step execution
   * @returns New context with merged step output
   */
  mergeStepOutput(
    currentContext: Record<string, unknown>,
    stepId: string,
    stepName: string,
    output: Record<string, unknown>
  ): Record<string, unknown> {
    const steps = (currentContext.steps as Record<string, unknown>) || {}

    return {
      ...currentContext,
      steps: {
        ...steps,
        [stepId]: {
          name: stepName,
          completedAt: new Date().toISOString(),
          output,
        },
      },
      // Provide convenient access to the last step's output
      lastStepOutput: output,
    }
  }

  /**
   * Get input for the next step
   * Combines trigger data, previous step outputs, and any custom input mapping
   *
   * @param context - Current execution context
   * @param previousStepId - ID of the previous step (null for first step)
   * @returns Input object for the next step
   */
  getStepInput(
    context: Record<string, unknown>,
    previousStepId: string | null
  ): Record<string, unknown> {
    const steps = (context.steps as Record<string, Record<string, unknown>>) || {}

    // For first step, return trigger data and application info
    if (!previousStepId) {
      return {
        trigger: context.trigger,
        application: context.application,
      }
    }

    // For subsequent steps, include previous step output
    const previousStep = steps[previousStepId]
    const previousOutput = (previousStep?.output as Record<string, unknown>) || {}

    return {
      trigger: context.trigger,
      application: context.application,
      previousStep: {
        id: previousStepId,
        output: previousOutput,
      },
      // Flatten previous output for convenience
      ...(typeof previousOutput === "object" && previousOutput !== null ? previousOutput : {}),
    }
  }

  /**
   * Serialize context for database storage
   * Ensures the context can be safely stored as JSON
   *
   * @param context - Context to serialize
   * @returns JSON-safe context object
   */
  serializeForStorage(context: Record<string, unknown>): Record<string, unknown> {
    try {
      // Round-trip through JSON to ensure serializability
      return JSON.parse(JSON.stringify(context))
    } catch (error) {
      this.logger.error("Failed to serialize context", { error })
      throw new Error("Context contains non-serializable data")
    }
  }

}
