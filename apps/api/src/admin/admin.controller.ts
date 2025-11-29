import { Controller, Get, Post, Body, UseGuards, Request } from "@nestjs/common"
import { AdminService } from "./admin.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { SuperadminGuard } from "../auth/guards/superadmin.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"

@ApiTags("Admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, SuperadminGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @ApiOperation({ summary: "Get platform stats (superadmin only)" })
  @Get("stats")
  async getStats() {
    return this.adminService.getStats()
  }

  @ApiOperation({ summary: "Get all organizations (superadmin only)" })
  @Get("organizations")
  async getAllOrganizations() {
    return this.adminService.getAllOrganizations()
  }

  @ApiOperation({ summary: "Create organization with owner (superadmin only)" })
  @Post("organizations")
  async createOrganizationWithOwner(
    @Body()
    body: {
      organizationName: string
      ownerEmail: string
      ownerName?: string
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Request() req: any
  ) {
    return this.adminService.createOrganizationWithOwner(body, req.user.sub)
  }
}
