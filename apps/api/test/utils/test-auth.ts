import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common"
import { UserRole, UserStatus } from "@prisma/client"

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
