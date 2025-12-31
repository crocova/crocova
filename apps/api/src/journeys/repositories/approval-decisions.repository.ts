import { Injectable } from "@nestjs/common"
import { ApprovalDecision, ApprovalType } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

export interface CreateApprovalDecisionData {
  stepExecutionId: string
  executionId: string
  organizationId: string
  decision: "APPROVED" | "REJECTED"
  approvalType: "MANUAL_EXECUTION" | "HUMAN_REVIEW"
  notes?: string | null
  decidedById: string
}

@Injectable()
export class ApprovalDecisionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create an approval decision record
   */
  async create(data: CreateApprovalDecisionData): Promise<void> {
    await this.prisma.journeyApprovalDecision.create({
      data: {
        stepExecutionId: data.stepExecutionId,
        executionId: data.executionId,
        organizationId: data.organizationId,
        decision: data.decision as ApprovalDecision,
        approvalType: data.approvalType as ApprovalType,
        notes: data.notes ?? null,
        decidedById: data.decidedById,
      },
    })
  }

  /**
   * Check if a decision already exists for a step execution.
   * @param stepExecutionId - The step execution to check
   */
  async existsForStepExecution(stepExecutionId: string): Promise<boolean> {
    const count = await this.prisma.journeyApprovalDecision.count({
      where: {
        stepExecutionId,
      },
    })
    return count > 0
  }
}
