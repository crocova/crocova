import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { Request } from "express"

import { PrismaService } from "../../prisma/prisma.service"
import { CaslAbility, CaslAbilityFactory } from "../casl-ability.factory"
import {
  PERMISSION_CHECK_KEY,
  SKIP_PERMISSION_CHECK_KEY,
} from "../decorators/check-permission.decorator"
import { AbilityContext, PermissionCheckMetadata } from "../types/permission.types"

// Extended request type with ability and user
export interface RequestWithAbility extends Request {
  user: {
    id: string
    email: string
    role: string
  }
  ability?: CaslAbility
  organizationId?: string
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly caslAbilityFactory: CaslAbilityFactory,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if permission check is skipped
    const skipCheck = this.reflector.getAllAndOverride<boolean>(SKIP_PERMISSION_CHECK_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (skipCheck) {
      return true
    }

    // Get permission requirements from decorator
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionCheckMetadata[]>(
      PERMISSION_CHECK_KEY,
      [context.getHandler(), context.getClass()]
    )

    // No permissions required - allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true
    }

    const request = context.switchToHttp().getRequest<RequestWithAbility>()
    const user = request.user

    if (!user) {
      throw new ForbiddenException("Authentication required")
    }

    // Extract organizationId from various sources
    const organizationId = this.extractOrganizationId(request)

    if (!organizationId) {
      throw new ForbiddenException("Organization context required for permission check")
    }

    // Store organizationId on request for downstream use
    request.organizationId = organizationId

    // Get user's membership in the organization
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: user.id,
        },
        deletedAt: null,
      },
      select: {
        id: true,
        role: true,
        customRoleId: true,
        status: true,
      },
    })

    // Check if user is an active member
    if (!membership || membership.status !== "ACTIVE") {
      throw new ForbiddenException("You are not an active member of this organization")
    }

    // Build the ability context
    const abilityContext: AbilityContext = {
      userId: user.id,
      organizationId,
      membership: {
        id: membership.id,
        role: membership.role,
        customRoleId: membership.customRoleId,
      },
    }

    // Create CASL ability for this user
    const ability = await this.caslAbilityFactory.createForUser(abilityContext)

    // Attach ability to request for use in services
    request.ability = ability

    // Check if user has at least one of the required permissions (OR logic)
    const hasPermission = requiredPermissions.some((permission) => {
      if (permission.field) {
        return ability.can(permission.action, permission.subject, permission.field)
      }
      return ability.can(permission.action, permission.subject)
    })

    if (!hasPermission) {
      const actions = requiredPermissions.map((p) => p.action).join(" or ")
      const subject = requiredPermissions[0].subject
      throw new ForbiddenException(`You do not have permission to ${actions} ${subject}`)
    }

    return true
  }

  /**
   * Extract organization ID from various request sources.
   * Priority: params > query > body > headers
   */
  private extractOrganizationId(request: RequestWithAbility): string | null {
    // From URL params
    const paramOrgId = request.params?.organizationId
    if (paramOrgId) {
      return typeof paramOrgId === "string" ? paramOrgId : String(paramOrgId)
    }

    // From query string
    const queryOrgId = request.query?.organizationId
    if (queryOrgId) {
      return typeof queryOrgId === "string" ? queryOrgId : String(queryOrgId)
    }

    // From request body
    const bodyOrgId = request.body?.organizationId
    if (bodyOrgId) {
      return typeof bodyOrgId === "string" ? bodyOrgId : String(bodyOrgId)
    }

    // From custom header
    const headerOrgId = request.headers?.["x-organization-id"]
    if (headerOrgId) {
      return Array.isArray(headerOrgId) ? headerOrgId[0] : headerOrgId
    }

    return null
  }
}
