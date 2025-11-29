import { Injectable } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { OrganizationEventAction, Prisma } from "@prisma/client"

@Injectable()
export class OrganizationEventsService {
  constructor(private prisma: PrismaService) {}

  // Organization events

  async logOrgCreated(organizationId: string, userId: string, metadata?: Record<string, unknown>) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_CREATED,
        organization_id: organizationId,
        user_id: userId,
        metadata: metadata as Prisma.InputJsonValue,
      },
    })
  }

  async logOrgUpdated(
    organizationId: string,
    userId: string,
    changes: string[],
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_UPDATED,
        organization_id: organizationId,
        user_id: userId,
        metadata: { changes, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logOrgDeleted(organizationId: string, userId: string, metadata?: Record<string, unknown>) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_DELETED,
        organization_id: organizationId,
        user_id: userId,
        metadata: metadata as Prisma.InputJsonValue,
      },
    })
  }

  // Member events

  async logMemberAdded(
    organizationId: string,
    userId: string,
    targetUserId: string,
    role: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_MEMBER_ADDED,
        organization_id: organizationId,
        user_id: userId,
        target_user_id: targetUserId,
        metadata: { role, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logMemberRemoved(
    organizationId: string,
    userId: string,
    targetUserId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_MEMBER_REMOVED,
        organization_id: organizationId,
        user_id: userId,
        target_user_id: targetUserId,
        metadata: metadata as Prisma.InputJsonValue,
      },
    })
  }

  async logMemberRoleChanged(
    organizationId: string,
    userId: string,
    targetUserId: string,
    oldRole: string,
    newRole: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_MEMBER_ROLE_CHANGED,
        organization_id: organizationId,
        user_id: userId,
        target_user_id: targetUserId,
        metadata: { oldRole, newRole, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  // Invitation events

  async logInvitationSent(
    organizationId: string,
    userId: string,
    email: string,
    role: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_INVITATION_SENT,
        organization_id: organizationId,
        user_id: userId,
        metadata: { email, role, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logInvitationAccepted(
    organizationId: string,
    userId: string,
    email: string,
    role: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_INVITATION_ACCEPTED,
        organization_id: organizationId,
        user_id: userId,
        metadata: { email, role, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logInvitationRevoked(
    organizationId: string,
    userId: string,
    email: string,
    invitationId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.ORGANIZATION_INVITATION_REVOKED,
        organization_id: organizationId,
        user_id: userId,
        metadata: { email, invitationId, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  // Team events

  async logTeamCreated(
    organizationId: string,
    userId: string,
    teamId: string,
    teamName: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.TEAM_CREATED,
        organization_id: organizationId,
        user_id: userId,
        target_team_id: teamId,
        metadata: { teamName, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logTeamUpdated(
    organizationId: string,
    userId: string,
    teamId: string,
    changes: string[],
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.TEAM_UPDATED,
        organization_id: organizationId,
        user_id: userId,
        target_team_id: teamId,
        metadata: { changes, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logTeamDeleted(
    organizationId: string,
    userId: string,
    teamId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.TEAM_DELETED,
        organization_id: organizationId,
        user_id: userId,
        target_team_id: teamId,
        metadata: metadata as Prisma.InputJsonValue,
      },
    })
  }

  // Team member events

  async logTeamMemberAdded(
    organizationId: string,
    userId: string,
    teamId: string,
    targetUserId: string,
    role: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.TEAM_MEMBER_ADDED,
        organization_id: organizationId,
        user_id: userId,
        target_team_id: teamId,
        target_user_id: targetUserId,
        metadata: { role, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  async logTeamMemberRemoved(
    organizationId: string,
    userId: string,
    teamId: string,
    targetUserId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.TEAM_MEMBER_REMOVED,
        organization_id: organizationId,
        user_id: userId,
        target_team_id: teamId,
        target_user_id: targetUserId,
        metadata: metadata as Prisma.InputJsonValue,
      },
    })
  }

  async logTeamMemberRoleChanged(
    organizationId: string,
    userId: string,
    teamId: string,
    targetUserId: string,
    oldRole: string,
    newRole: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.organization_events.create({
      data: {
        action: OrganizationEventAction.TEAM_MEMBER_ROLE_CHANGED,
        organization_id: organizationId,
        user_id: userId,
        target_team_id: teamId,
        target_user_id: targetUserId,
        metadata: { oldRole, newRole, ...metadata } as Prisma.InputJsonValue,
      },
    })
  }

  // Query methods

  async findByOrganization(organizationId: string, limit: number = 100) {
    return this.prisma.organization_events.findMany({
      where: { organization_id: organizationId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }

  async findByUser(userId: string, limit: number = 100) {
    return this.prisma.organization_events.findMany({
      where: { user_id: userId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }

  async findByTeam(teamId: string, limit: number = 100) {
    return this.prisma.organization_events.findMany({
      where: { target_team_id: teamId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }
}
