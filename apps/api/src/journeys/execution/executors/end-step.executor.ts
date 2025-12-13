import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ConfigValidationResult, StepExecutionContext, StepExecutionResult } from "../interfaces"
import { BaseStepExecutor } from "./base-step-executor"

/**
 * End Step Executor
 * A no-op step that marks the end of a journey
 * Used as a terminal step for explicit journey completion
 */
@Injectable()
export class EndStepExecutor extends BaseStepExecutor {
  protected readonly stepTypeName = "END"

  constructor(
    @Inject(getLoggerToken(EndStepExecutor.name))
    protected readonly logger: CrocovaLogger
  ) {
    super()
  }

  /**
   * Execute the END step
   * Simply returns success - this is a no-op step
   */
  protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
    this.logger.log("Journey reached END step", {
      executionId: context.executionId,
      stepName: context.step.name,
    })

    return this.success({
      message: "Journey completed successfully",
      completedAt: new Date().toISOString(),
    })
  }

  /**
   * Validate END step configuration
   * END step doesn't require any configuration
   */
  validateConfig(_config: Record<string, unknown>): ConfigValidationResult {
    // END step has no required configuration
    return { valid: true }
  }

  /**
   * END step should never retry - it always succeeds
   */
  canRetry(): boolean {
    return false
  }

  /**
   * Default timeout - END step executes instantly
   */
  getDefaultTimeout(): number {
    return 5 // 5 seconds (very generous for a no-op)
  }

  /**
   * Description of this step type
   */
  getDescription(): string {
    return "Marks the end of the journey workflow"
  }
}
