import { Body, Controller, Get, Param, Post, Request, UseGuards } from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateDepartmentDto } from "../dtos/create-department.dto"
import { DepartmentDto, DepartmentWithCountDto } from "../dtos/department.dto"
import { DepartmentsService } from "../services/departments.service"

@ApiTags("departments")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/departments")
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Post()
  @CheckPermission("manage", "Department")
  @ApiOperation({ summary: "Create a new department" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 201, description: "Department created successfully", type: DepartmentDto })
  @ApiResponse({ status: 400, description: "Department name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto },
    @Body() createDto: CreateDepartmentDto
  ): Promise<DepartmentDto> {
    return this.departmentsService.create(organizationId, createDto)
  }

  @Get()
  @CheckPermission("read", "Department")
  @ApiOperation({ summary: "List all departments in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of departments",
    type: [DepartmentWithCountDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto }
  ): Promise<DepartmentWithCountDto[]> {
    return this.departmentsService.findAll(organizationId)
  }
}
