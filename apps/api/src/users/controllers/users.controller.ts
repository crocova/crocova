import { Controller, ForbiddenException, Get, Query, Request, UseGuards } from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { AccountPublicDto } from "../dtos/account.dto"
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
}
