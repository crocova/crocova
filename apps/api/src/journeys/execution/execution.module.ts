import { BullModule } from "@nestjs/bull"
import { forwardRef, Inject, Module, OnModuleInit } from "@nestjs/common"
import { EventEmitterModule } from "@nestjs/event-emitter"

import { CrocovaLogger, CrocovaLoggerModule, getLoggerToken } from "@crocova/logger"

import { ApplicationsModule } from "../../applications/applications.module"
import { DocumentsModule } from "../../documents/documents.module"
import { EmailTemplatesModule } from "../../email-templates/email-templates.module"
import { EmailModule } from "../../email/email.module"
import { InterviewTemplatesModule } from "../../interview-templates/interview-templates.module"
import { OrganizationsModule } from "../../organizations/organizations.module"
import { PrismaModule } from "../../prisma/prisma.module"
import { SchedulingModule } from "../../scheduling/scheduling.module"
import { ApprovalDecisionsRepository } from "../repositories/approval-decisions.repository"
import { JourneyEventsRepository } from "../repositories/journey-events.repository"
// Repositories
import { JourneyExecutionsRepository } from "../repositories/journey-executions.repository"
import { JourneysRepository } from "../repositories/journeys.repository"
import { NotificationDispatchLogRepository } from "../repositories/notification-dispatch-log.repository"
import { StepExecutionsRepository } from "../repositories/step-executions.repository"
import { AnalyzeCVExecutor } from "./executors/analyze-cv.executor"
import { EndStepExecutor } from "./executors/end-step.executor"
import { ScheduleInterviewExecutor } from "./executors/schedule-interview.executor"
// Executors
import { StepExecutorRegistry } from "./executors/step-executor-registry"
// Listeners
import { JourneyTriggerListener } from "./listeners/journey-trigger.listener"
import { NotificationDispatchListener } from "./listeners/notification-dispatch.listener"
import { StepApprovalListener } from "./listeners/step-approval.listener"
import { StepCallbackListener } from "./listeners/step-callback.listener"
import { StepCompletedListener } from "./listeners/step-completed.listener"
import { StepExecutionListener } from "./listeners/step-execution.listener"
import { StepFailedListener } from "./listeners/step-failed.listener"
import { StepRetryListener } from "./listeners/step-retry.listener"
import { StepTimeoutListener } from "./listeners/step-timeout.listener"
// Processors
import { RetryQueueProcessor } from "./processors/retry-queue.processor"
// Services
import { JourneyExecutionService } from "./services/journey-execution.service"
import { RetryStrategyService } from "./services/retry-strategy.service"
import { StepExecutionService } from "./services/step-execution.service"
import { StepProgressionService } from "./services/step-progression.service"

/**
 * Execution Module
 *
 * Provides the journey execution engine including:
 * - Step execution with isolation and retry
 * - Linear step progression
 * - Event-driven triggers and progression
 * - Executor registry for different step types
 * - Durable retry scheduling via Bull/Redis
 *
 * Follows Dependency Inversion Principle - depends on abstractions (interfaces)
 *
 * Uses Bull/Redis for durable job scheduling:
 * - Step retries survive server restarts
 * - Redis required for Bull queue persistence
 */
@Module({
  imports: [
    PrismaModule,
    forwardRef(() => OrganizationsModule),
    forwardRef(() => ApplicationsModule),
    DocumentsModule,
    EmailModule,
    EmailTemplatesModule,
    InterviewTemplatesModule,
    forwardRef(() => SchedulingModule),
    EventEmitterModule.forRoot({
      // Use wildcards for flexibility
      wildcard: true,
      // Maximum listeners per event
      maxListeners: 10,
      // Verbose mode for debugging
      verboseMemoryLeak: true,
    }),
    // Bull queue for durable retry scheduling
    BullModule.registerQueue({
      name: "journey-retry",
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: 100, // Keep last 100 failed jobs for debugging
      },
    }),
    CrocovaLoggerModule.forFeature([
      "ExecutionModule",
      "StepExecutorRegistry",
      "StepExecutionService",
      "StepProgressionService",
      "JourneyExecutionService",
      "JourneyTriggerListener",
      "StepExecutionListener",
      "StepApprovalListener",
      "StepCallbackListener",
      "StepCompletedListener",
      "StepFailedListener",
      "StepTimeoutListener",
      "StepRetryListener",
      "NotificationDispatchListener",
      "RetryQueueProcessor",
      "AnalyzeCVExecutor",
      "EndStepExecutor",
      "ScheduleInterviewExecutor",
    ]),
  ],
  providers: [
    // Repositories
    JourneyExecutionsRepository,
    StepExecutionsRepository,
    JourneysRepository,
    JourneyEventsRepository,
    ApprovalDecisionsRepository,
    NotificationDispatchLogRepository,

    // Core Services
    JourneyExecutionService,
    StepExecutionService,
    StepProgressionService,
    RetryStrategyService,

    // Executors
    StepExecutorRegistry,
    AnalyzeCVExecutor,
    EndStepExecutor,
    ScheduleInterviewExecutor,

    // Event Listeners
    JourneyTriggerListener,
    StepExecutionListener,
    StepApprovalListener,
    StepCallbackListener,
    StepCompletedListener,
    StepFailedListener,
    StepTimeoutListener,
    StepRetryListener,
    NotificationDispatchListener,

    // Queue Processors
    RetryQueueProcessor,
  ],
  exports: [
    // Export services for use by other modules
    JourneyExecutionService,
    StepExecutionService,
    StepExecutorRegistry,
    JourneyExecutionsRepository,
    StepExecutionsRepository,
  ],
})
export class ExecutionModule implements OnModuleInit {
  constructor(
    @Inject(getLoggerToken(ExecutionModule.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  /**
   * Initialize module and recover any orphaned executions
   * This is called after all modules are initialized
   */
  async onModuleInit(): Promise<void> {
    // Delay recovery slightly to ensure all services are ready
    setTimeout(() => {
      this.logger.log("Triggering orphan execution recovery...")
      this.journeyExecutionService.recoverOrphanedExecutions().catch((error) => {
        this.logger.error("Failed to recover orphaned executions", {
          error: error instanceof Error ? error.message : String(error),
        })
      })
    }, 5000)
  }
}
