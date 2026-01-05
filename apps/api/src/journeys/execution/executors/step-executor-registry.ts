import { Inject, Injectable, OnModuleInit } from "@nestjs/common"
import { JourneyStepType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { IStepExecutor } from "../interfaces"
import { AnalyzeCVExecutor } from "./analyze-cv.executor"
import { EndStepExecutor } from "./end-step.executor"
import { ScheduleInterviewExecutor } from "./schedule-interview.executor"

/**
 * Registry for step executors
 * Implements Strategy pattern - allows adding new executors without modifying this class
 *
 * Follows Open/Closed Principle: open for extension (new executors),
 * closed for modification (registry logic unchanged)
 */
@Injectable()
export class StepExecutorRegistry implements OnModuleInit {
  private readonly executors = new Map<JourneyStepType, IStepExecutor>()

  constructor(
    @Inject(getLoggerToken(StepExecutorRegistry.name))
    private readonly logger: CrocovaLogger,
    private readonly analyzeCVExecutor: AnalyzeCVExecutor,
    private readonly endStepExecutor: EndStepExecutor,
    private readonly scheduleInterviewExecutor: ScheduleInterviewExecutor
  ) {}

  /**
   * Register executors on module initialization
   */
  onModuleInit() {
    this.logger.log("Initializing step executor registry")

    // Register implemented executors
    this.register(JourneyStepType.ANALYZE_CV, this.analyzeCVExecutor)
    this.register(JourneyStepType.SCHEDULE_INTERVIEW, this.scheduleInterviewExecutor)
    this.register(JourneyStepType.END, this.endStepExecutor)

    // Future executors will be added here:
    // this.register(JourneyStepType.AI_SCREEN_CALL, this.aiScreenCallExecutor)
    // this.register(JourneyStepType.AI_SCREEN_VIDEO, this.aiScreenVideoExecutor)
    // this.register(JourneyStepType.HIRING_MANAGER_SCREEN, this.hiringManagerScreenExecutor)

    this.logger.log(`Registered ${this.executors.size} step executors`)
  }

  /**
   * Register an executor for a step type
   */
  register(type: JourneyStepType, executor: IStepExecutor): void {
    if (this.executors.has(type)) {
      this.logger.warn(`Overwriting existing executor for step type: ${type}`)
    }

    this.executors.set(type, executor)
    this.logger.debug(`Registered executor for step type: ${type}`)
  }

  /**
   * Get executor for a step type
   * Throws if no executor is registered
   */
  getExecutor(type: JourneyStepType): IStepExecutor {
    const executor = this.executors.get(type)

    if (!executor) {
      throw new Error(
        `No executor registered for step type: ${type}. ` +
          `Available types: ${Array.from(this.executors.keys()).join(", ")}`
      )
    }

    return executor
  }

  /**
   * Check if an executor is registered for a step type
   */
  hasExecutor(type: JourneyStepType): boolean {
    return this.executors.has(type)
  }

  /**
   * Get all registered step types
   */
  getRegisteredTypes(): JourneyStepType[] {
    return Array.from(this.executors.keys())
  }

  /**
   * Get executor info for all registered types
   * Useful for API documentation and UI
   */
  getExecutorInfo(): Array<{
    type: JourneyStepType
    description: string
    defaultTimeout: number
  }> {
    return Array.from(this.executors.entries()).map(([type, executor]) => ({
      type,
      description: executor.getDescription(),
      defaultTimeout: executor.getDefaultTimeout(),
    }))
  }

  /**
   * Check if all required step types have executors
   * Useful for validation when activating a journey
   */
  validateStepTypes(types: JourneyStepType[]): {
    valid: boolean
    missingTypes: JourneyStepType[]
  } {
    const missingTypes = types.filter((type) => !this.hasExecutor(type))

    return {
      valid: missingTypes.length === 0,
      missingTypes,
    }
  }
}
