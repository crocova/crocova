import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuditService } from "../audit/audit.service"
import { OrganizationRole, MemberStatus } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class OrganizationMembersService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService
  ) {}

  async findAll(organizationId: string) {
    const members = await this.prisma.organization_members.findMany({
      where: {
        organization_id: organizationId,
        deleted_at: null,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            status: true,
          },
        },
      },
      orderBy: [
        { role: "asc" },
        { joined_at: "asc" },
      ],
    })

    return members.map((m) => ({
      id: m.id,
      userId: m.user_id,
      organizationId: m.organization_id,
      role: m.role,
      status: m.status,
      permissions: m.permissions,
      joinedAt: m.joined_at,
      user: m.users,
    }))
  }

  async findOne(organizationId: string, userId: string) {
    const member = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            status: true,
          },
        },
      },
    })

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    return {
      id: member.id,
      userId: member.user_id,
      organizationId: member.organization_id,
      role: member.role,
      status: member.status,
      permissions: member.permissions,
      joinedAt: member.joined_at,
      user: member.users,
    }
  }

  async addMember(
    organizationId: string,
    addedByUserId: string,
    data: {
      userId: string
      role?: OrganizationRole
    }
  ) {
    // Check if user is already a member
    const existing = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: data.userId,
        },
      },
    })

    if (existing) {
      throw new BadRequestException("User is already a member of this organization")
    }

    // Check that user exists
    const user = await this.prisma.user.findUnique({
      where: { id: data.userId },
    })

    if (!user) {
      throw new NotFoundException("User not found")
    }

    const member = await this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: organizationId,
        user_id: data.userId,
        role: data.role || OrganizationRole.MEMBER,
        status: MemberStatus.ACTIVE,
        permissions: {},
        invited_by: addedByUserId,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    await this.auditService.log({
      action: "ORGANIZATION_MEMBER_ADDED",
      userId: addedByUserId,
      metadata: {
        organizationId,
        memberId: data.userId,
        role: data.role || OrganizationRole.MEMBER,
      },
    })

    return member
  }

  async updateRole(
    organizationId: string,
    targetUserId: string,
    updatedByUserId: string,
    newRole: OrganizationRole
  ) {
    const member = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: targetUserId,
        },
      },
    })

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    // Cannot change owner role unless transferring ownership
    if (member.role === OrganizationRole.OWNER && newRole !== OrganizationRole.OWNER) {
      throw new BadRequestException("Cannot demote owner. Transfer ownership first.")
    }

    // If promoting to owner, demote current owner
    if (newRole === OrganizationRole.OWNER) {
      await this.prisma.organization_members.updateMany({
        where: {
          organization_id: organizationId,
          role: OrganizationRole.OWNER,
        },
        data: { role: OrganizationRole.ADMIN },
      })

      // Update organization owner_id
      await this.prisma.organizations.update({
        where: { id: organizationId },
        data: { owner_id: targetUserId },
      })
    }

    const oldRole = member.role

    const updated = await this.prisma.organization_members.update({
      where: { id: member.id },
      data: { role: newRole },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    await this.auditService.log({
      action: "ORGANIZATION_MEMBER_ROLE_CHANGED",
      userId: updatedByUserId,
      metadata: {
        organizationId,
        memberId: targetUserId,
        oldRole,
        newRole,
      },
    })

    return updated
  }

  async removeMember(organizationId: string, targetUserId: string, removedByUserId: string) {
    const member = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: targetUserId,
        },
      },
    })

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    // Cannot remove owner
    if (member.role === OrganizationRole.OWNER) {
      throw new BadRequestException("Cannot remove organization owner")
    }

    // Soft delete
    await this.prisma.organization_members.update({
      where: { id: member.id },
      data: { deleted_at: new Date() },
    })

    // Clear current_organization_id if this was user's current org
    await this.prisma.user.updateMany({
      where: {
        id: targetUserId,
        current_organization_id: organizationId,
      },
      data: { current_organization_id: null },
    })

    await this.auditService.log({
      action: "ORGANIZATION_MEMBER_REMOVED",
      userId: removedByUserId,
      metadata: {
        organizationId,
        memberId: targetUserId,
        role: member.role,
      },
    })

    return { success: true }
  }

  async leaveOrganization(organizationId: string, userId: string) {
    const member = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
      },
    })

    if (!member) {
      throw new NotFoundException("You are not a member of this organization")
    }

    // Owner cannot leave
    if (member.role === OrganizationRole.OWNER) {
      throw new BadRequestException("Owner cannot leave. Transfer ownership first.")
    }

    await this.prisma.organization_members.update({
      where: { id: member.id },
      data: { deleted_at: new Date() },
    })

    // Clear current_organization_id
    await this.prisma.user.update({
      where: { id: userId },
      data: { current_organization_id: null },
    })

    return { success: true }
  }
}
