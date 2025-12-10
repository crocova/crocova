import { Injectable } from "@nestjs/common"
import { OrganizationEventAction } from "@prisma/client"

import { OrganizationEventsRepository } from "../repositories/organization-events.repository"

@Injectable()
export class OrganizationEventsService {
  constructor(private readonly organizationEventsRepository: OrganizationEventsRepository) {}

  // Organization events

  async logOrgCreated(organizationId: string, userId: string, metadata?: Record<string, unknown>) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_CREATED,
      organizationId,
      userId,
      metadata,
    })
  }

  async logOrgUpdated(
    organizationId: string,
    userId: string,
    changes: string[],
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_UPDATED,
      organizationId,
      userId,
      metadata: { changes, ...metadata },
    })
  }

  async logOrgDeleted(organizationId: string, userId: string, metadata?: Record<string, unknown>) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_DELETED,
      organizationId,
      userId,
      metadata,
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
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_MEMBER_ADDED,
      organizationId,
      userId,
      targetUserId,
      metadata: { role, ...metadata },
    })
  }

  async logMemberRemoved(
    organizationId: string,
    userId: string,
    targetUserId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_MEMBER_REMOVED,
      organizationId,
      userId,
      targetUserId,
      metadata,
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
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_MEMBER_ROLE_CHANGED,
      organizationId,
      userId,
      targetUserId,
      metadata: { oldRole, newRole, ...metadata },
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
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_INVITATION_SENT,
      organizationId,
      userId,
      metadata: { email, role, ...metadata },
    })
  }

  async logInvitationAccepted(
    organizationId: string,
    userId: string,
    email: string,
    role: string,
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_INVITATION_ACCEPTED,
      organizationId,
      userId,
      metadata: { email, role, ...metadata },
    })
  }

  async logInvitationRevoked(
    organizationId: string,
    userId: string,
    email: string,
    invitationId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.ORGANIZATION_INVITATION_REVOKED,
      organizationId,
      userId,
      metadata: { email, invitationId, ...metadata },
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
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.TEAM_CREATED,
      organizationId,
      userId,
      targetTeamId: teamId,
      metadata: { teamName, ...metadata },
    })
  }

  async logTeamUpdated(
    organizationId: string,
    userId: string,
    teamId: string,
    changes: string[],
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.TEAM_UPDATED,
      organizationId,
      userId,
      targetTeamId: teamId,
      metadata: { changes, ...metadata },
    })
  }

  async logTeamDeleted(
    organizationId: string,
    userId: string,
    teamId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.TEAM_DELETED,
      organizationId,
      userId,
      targetTeamId: teamId,
      metadata,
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
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.TEAM_MEMBER_ADDED,
      organizationId,
      userId,
      targetTeamId: teamId,
      targetUserId,
      metadata: { role, ...metadata },
    })
  }

  async logTeamMemberRemoved(
    organizationId: string,
    userId: string,
    teamId: string,
    targetUserId: string,
    metadata?: Record<string, unknown>
  ) {
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.TEAM_MEMBER_REMOVED,
      organizationId,
      userId,
      targetTeamId: teamId,
      targetUserId,
      metadata,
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
    return this.organizationEventsRepository.create({
      action: OrganizationEventAction.TEAM_MEMBER_ROLE_CHANGED,
      organizationId,
      userId,
      targetTeamId: teamId,
      targetUserId,
      metadata: { oldRole, newRole, ...metadata },
    })
  }

  // Query methods

  async findByOrganization(organizationId: string, limit?: number) {
    return this.organizationEventsRepository.findByOrganization(organizationId, limit)
  }

  async findByUser(userId: string, limit?: number) {
    return this.organizationEventsRepository.findByUser(userId, limit)
  }

  async findByTeam(teamId: string, limit?: number) {
    return this.organizationEventsRepository.findByTeam(teamId, limit)
  }
}
