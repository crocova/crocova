import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { UserRole, UserStatus } from "@prisma/client"

import { PERMISSION_CHECK_KEY } from "../../src/permissions/decorators/check-permission.decorator"
import { PermissionCheckMetadata } from "../../src/permissions/types/permission.types"
import { UserDto } from "../../src/users/dtos/user.dto"

/**
 * Default test user that will be injected when auth is mocked
 */
export const DEFAULT_TEST_USER: UserDto = {
  id: "test-user-id",
  email: "test@example.com",
  name: "Test User",
  image: null,
  role: UserRole.USER,
  status: UserStatus.ACTIVE,
  currentOrganizationId: null,
  emailVerified: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
  lastLoginAt: new Date(),
  timezoneId: "test-timezone-id",
  timezone: {
    id: "test-timezone-id",
    code: "UTC",
    label: "UTC",
    utcOffset: "+00:00",
    region: "UTC",
  },
}

/**
 * Test admin user
 */
export const ADMIN_TEST_USER: UserDto = {
  ...DEFAULT_TEST_USER,
  id: "test-admin-id",
  email: "admin@test.com",
  name: "Test Admin",
  role: UserRole.ADMIN,
}

/**
 * Test superadmin user
 */
export const SUPERADMIN_TEST_USER: UserDto = {
  ...DEFAULT_TEST_USER,
  id: "test-superadmin-id",
  email: "superadmin@test.com",
  name: "Test Superadmin",
  role: UserRole.SUPERADMIN,
}

/**
 * Mocked JWT Auth Guard that injects a configurable test user
 * Supports simulating unauthenticated requests for testing auth requirements
 */
@Injectable()
export class MockJwtAuthGuard implements CanActivate {
  private static currentUser: UserDto = DEFAULT_TEST_USER
  private static simulateUnauthenticated = false

  static setUser(user: UserDto): void {
    MockJwtAuthGuard.currentUser = user
  }

  static resetUser(): void {
    MockJwtAuthGuard.currentUser = DEFAULT_TEST_USER
    MockJwtAuthGuard.simulateUnauthenticated = false
  }

  static getUser(): UserDto {
    return MockJwtAuthGuard.currentUser
  }

  /**
   * Enable simulation of unauthenticated requests (returns 401)
   * Call resetUser() to disable after the test
   */
  static setUnauthenticated(): void {
    MockJwtAuthGuard.simulateUnauthenticated = true
  }

  canActivate(context: ExecutionContext): boolean {
    if (MockJwtAuthGuard.simulateUnauthenticated) {
      throw new UnauthorizedException()
    }
    const request = context.switchToHttp().getRequest()
    request.user = MockJwtAuthGuard.currentUser
    return true
  }
}

/**
 * Guard that always denies access - for testing unauthorized scenarios
 */
@Injectable()
export class MockDenyAuthGuard implements CanActivate {
  canActivate(): boolean {
    return false
  }
}

/**
 * Helper to create a user DTO with specific overrides
 */
export function createTestUserDto(overrides: Partial<UserDto> = {}): UserDto {
  return {
    ...DEFAULT_TEST_USER,
    id: `test-user-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    ...overrides,
  }
}

/**
 * Mock ability object for testing
 * Provides can/cannot methods that respect MockPermissionsGuard configuration
 */
interface MockAbility {
  can: (action: string, subject: string, field?: string) => boolean
  cannot: (action: string, subject: string, field?: string) => boolean
}

/**
 * Mocked Permissions Guard that bypasses CASL permission checks in tests.
 * Supports configuring which permissions to allow/deny.
 */
@Injectable()
export class MockPermissionsGuard implements CanActivate {
  private static shouldAllow = true
  private static deniedPermissions: Set<string> = new Set()

  /**
   * Allow all permissions (default state)
   */
  static allowAll(): void {
    this.shouldAllow = true
    this.deniedPermissions.clear()
  }

  /**
   * Deny all permissions - returns 403 for all protected routes
   */
  static denyAll(): void {
    this.shouldAllow = false
  }

  /**
   * Deny a specific permission (action + resource)
   */
  static denyPermission(action: string, resource: string): void {
    this.deniedPermissions.add(`${action}:${resource}`)
  }

  /**
   * Reset to default state (allow all)
   */
  static reset(): void {
    this.shouldAllow = true
    this.deniedPermissions.clear()
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()

    // Attach mock ability to request for controllers that use it
    const mockAbility: MockAbility = {
      can: (action: string, subject: string, _field?: string) => {
        if (!MockPermissionsGuard.shouldAllow) return false
        return !MockPermissionsGuard.deniedPermissions.has(`${action}:${subject}`)
      },
      cannot: (action: string, subject: string, field?: string) => {
        return !mockAbility.can(action, subject, field)
      },
    }
    request.ability = mockAbility

    // If denyAll is set, throw ForbiddenException
    if (!MockPermissionsGuard.shouldAllow) {
      throw new ForbiddenException("Permission denied (test mock)")
    }

    // Check @CheckPermission metadata against denied permissions
    if (MockPermissionsGuard.deniedPermissions.size > 0) {
      const reflector = new Reflector()
      const permissionChecks = reflector.getAllAndOverride<PermissionCheckMetadata[]>(
        PERMISSION_CHECK_KEY,
        [context.getHandler(), context.getClass()]
      )
      if (permissionChecks && permissionChecks.length > 0) {
        const hasPermission = permissionChecks.some((check) =>
          mockAbility.can(check.action, check.subject, check.field)
        )
        if (!hasPermission) {
          throw new ForbiddenException("Permission denied (test mock - denied permission)")
        }
      }
    }

    return true
  }
}
