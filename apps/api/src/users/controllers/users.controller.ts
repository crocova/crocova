import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Patch,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { AccountPublicDto } from "../dtos/account.dto"
import { UpdateUserDto } from "../dtos/update-user.dto"
import { UserDto } from "../dtos/user.dto"
import { UsersService } from "../services/users.service"

@ApiTags("Users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @ApiOperation({ summary: "Update current user profile" })
  @ApiResponse({ status: 200, type: UserDto, description: "Updated user profile" })
  @Patch("me")
  async updateProfile(
    @Request() req: { user: UserDto },
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UserDto> {
    // Only allow updating safe fields (not role/status which are admin-only)
    const { timezoneId, name, image } = updateUserDto
    return this.usersService.update(req.user.id, { timezoneId, name, image })
  }

  @ApiOperation({ summary: "Get connected email accounts (user's or organization's)" })
  @ApiQuery({
    name: "organizationId",
    required: false,
    description: "Organization ID to get all members' connected accounts",
  })
  @ApiResponse({
    status: 200,
    type: [AccountPublicDto],
    description: "List of connected email accounts",
  })
  @Get("me/connected-accounts")
  async getConnectedEmailAccounts(
    @Query("organizationId") organizationId: string | undefined,
    @Request() req: { user: UserDto }
  ): Promise<AccountPublicDto[]> {
    if (organizationId) {
      const isMember = await this.organizationsService.isMember(organizationId, req.user.id)
      if (!isMember) {
        throw new ForbiddenException("You don't have access to this organization's accounts")
      }
      return this.usersService.getConnectedEmailAccountsForOrganization(organizationId)
    }
    return this.usersService.getConnectedEmailAccounts(req.user.id)
  }

  @ApiOperation({ summary: "Get Google Calendar connection status" })
  @ApiResponse({
    status: 200,
    description: "Calendar connection status",
  })
  @Get("me/calendar-status")
  async getCalendarStatus(@Request() req: { user: UserDto }): Promise<{
    connected: boolean
    hasCalendarScope: boolean
    requiresReauth: boolean
  }> {
    return this.usersService.getCalendarConnectionStatus(req.user.id)
  }
}
