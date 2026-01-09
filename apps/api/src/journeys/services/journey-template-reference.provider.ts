import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  ITemplateReferenceProvider,
  TemplateReference,
} from "../../email-templates/interfaces/template-reference-provider.interface"
import { PrismaService } from "../../prisma/prisma.service"

interface NotificationQueryResult {
  id: string
  stepName: string
  journeyName: string
  journeyId: string
  stepId: string
}

interface StepQueryResult {
  id: string
  name: string
  type: string
  journeyName: string
  journeyId: string
}

/**
 * Provider for finding email template references in journey configurations
 *
 * Checks:
 * 1. JourneyStepNotification.config.templateId - EMAIL notifications
 * 2. JourneyStep.config.templateId - Step configurations that use email templates
 */
@Injectable()
export class JourneyTemplateReferenceProvider implements ITemplateReferenceProvider {
  readonly name = "Journey Notifications & Steps"

  constructor(
    @Inject(getLoggerToken(JourneyTemplateReferenceProvider.name))
    private readonly logger: CrocovaLogger,
    private readonly prisma: PrismaService
  ) {}

  async findReferences(templateId: string, organizationId: string): Promise<TemplateReference[]> {
    const references: TemplateReference[] = []

    // Find references in both locations in parallel
    const [notificationRefs, stepRefs] = await Promise.all([
      this.findNotificationReferences(templateId, organizationId),
      this.findStepReferences(templateId, organizationId),
    ])

    references.push(...notificationRefs, ...stepRefs)

    this.logger.debug("Found template references in journeys", {
      templateId,
      organizationId,
      notificationCount: notificationRefs.length,
      stepCount: stepRefs.length,
    })

    return references
  }

  /**
   * Find JourneyStepNotification.config.templateId references
   * This is the primary way email templates are linked to journey notifications
   */
  private async findNotificationReferences(
    templateId: string,
    organizationId: string
  ): Promise<TemplateReference[]> {
    try {
      // Query for notifications with templateId in their JSON config
      const notifications = await this.prisma.$queryRaw<NotificationQueryResult[]>`
        SELECT
          jsn.id,
          js.name as "stepName",
          j.name as "journeyName",
          j.id as "journeyId",
          js.id as "stepId"
        FROM journey_step_notifications jsn
        JOIN journey_steps js ON jsn.step_id = js.id AND js.deleted_at IS NULL
        JOIN journeys j ON js.journey_id = j.id AND j.deleted_at IS NULL
        WHERE j.organization_id = ${organizationId}
          AND jsn.deleted_at IS NULL
          AND jsn.config->>'templateId' = ${templateId}
      `

      return notifications.map((n) => ({
        type: "JourneyStepNotification",
        id: n.id,
        displayName: `Email notification in "${n.stepName}" step of journey "${n.journeyName}"`,
        context: {
          journeyId: n.journeyId,
          journeyName: n.journeyName,
          stepId: n.stepId,
          stepName: n.stepName,
        },
      }))
    } catch (error) {
      this.logger.error("Failed to query notification template references", {
        templateId,
        organizationId,
        error: error instanceof Error ? error.message : String(error),
      })
      return []
    }
  }

  /**
   * Find JourneyStep.config.templateId or config.emailTemplateId references
   * Some step types (like ANALYZE_CV) can reference email templates directly in their config
   */
  private async findStepReferences(
    templateId: string,
    organizationId: string
  ): Promise<TemplateReference[]> {
    try {
      // Query for steps with templateId or emailTemplateId in their JSON config
      const steps = await this.prisma.$queryRaw<StepQueryResult[]>`
        SELECT
          js.id,
          js.name,
          js.type,
          j.name as "journeyName",
          j.id as "journeyId"
        FROM journey_steps js
        JOIN journeys j ON js.journey_id = j.id AND j.deleted_at IS NULL
        WHERE j.organization_id = ${organizationId}
          AND js.deleted_at IS NULL
          AND (
            js.config->>'templateId' = ${templateId}
            OR js.config->>'emailTemplateId' = ${templateId}
          )
      `

      return steps.map((s) => ({
        type: "JourneyStepConfig",
        id: s.id,
        displayName: `${s.type} step "${s.name}" in journey "${s.journeyName}"`,
        context: {
          journeyId: s.journeyId,
          journeyName: s.journeyName,
          stepId: s.id,
          stepName: s.name,
          stepType: s.type,
        },
      }))
    } catch (error) {
      this.logger.error("Failed to query step template references", {
        templateId,
        organizationId,
        error: error instanceof Error ? error.message : String(error),
      })
      return []
    }
  }
}
