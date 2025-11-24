import { Controller, Get, Query, UseGuards, Request, ForbiddenException } from "@nestjs/common"
import { AuditService } from "./audit.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"

@ApiTags("audit")
@ApiBearerAuth()
@Controller("audit-logs")
@UseGuards(JwtAuthGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: "Get audit logs" })
  async findAll(
    @Request() req,
    @Query("skip") skip?: string,
    @Query("take") take?: string,
    @Query("userId") userId?: string,
    @Query("action") action?: string
  ) {
    // Only admins can view all logs
    if (req.user.role !== "ADMIN") {
      throw new ForbiddenException("Only admins can view audit logs")
    }

    const where: Record<string, unknown> = {}
    if (userId) where.userId = userId
    if (action) where.action = action

    return this.auditService.findAll({
      skip: skip ? parseInt(skip, 10) : undefined,
      take: take ? parseInt(take, 10) : 50,
      where,
    })
  }

  @Get("my-logs")
  @ApiOperation({ summary: "Get current user audit logs" })
  async getMyLogs(@Request() req, @Query("limit") limit?: string) {
    return this.auditService.findByUserId(req.user.id, limit ? parseInt(limit, 10) : 50)
  }
}
