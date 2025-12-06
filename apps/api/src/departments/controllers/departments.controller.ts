import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateDepartmentDto } from "../dtos/create-department.dto"
import { DepartmentDto, DepartmentWithCountDto } from "../dtos/department.dto"
import { UpdateDepartmentDto } from "../dtos/update-department.dto"
import { DepartmentsService } from "../services/departments.service"

@ApiTags("departments")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/departments")
export class DepartmentsController {
  constructor(
    private readonly departmentsService: DepartmentsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new department" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 201, description: "Department created successfully", type: DepartmentDto })
  @ApiResponse({ status: 400, description: "Department name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateDepartmentDto
  ): Promise<DepartmentDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.departmentsService.create(organizationId, createDto)
  }

  @Get()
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
    @Request() req: { user: UserDto }
  ): Promise<DepartmentWithCountDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.departmentsService.findAll(organizationId)
  }

  @Get(":departmentId")
  @ApiOperation({ summary: "Get department details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "departmentId", description: "Department ID" })
  @ApiResponse({ status: 200, description: "Department details", type: DepartmentDto })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Department not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("departmentId") departmentId: string,
    @Request() req: { user: UserDto }
  ): Promise<DepartmentDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.departmentsService.findById(departmentId, organizationId)
  }

  @Patch(":departmentId")
  @ApiOperation({ summary: "Update department" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "departmentId", description: "Department ID" })
  @ApiResponse({ status: 200, description: "Department updated successfully", type: DepartmentDto })
  @ApiResponse({ status: 400, description: "Department name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Department not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("departmentId") departmentId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateDepartmentDto
  ): Promise<DepartmentDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.departmentsService.update(departmentId, organizationId, updateDto)
  }

  @Delete(":departmentId")
  @ApiOperation({ summary: "Delete department" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "departmentId", description: "Department ID" })
  @ApiResponse({
    status: 200,
    description: "Department deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Department not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("departmentId") departmentId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.departmentsService.delete(departmentId, organizationId)
  }
}
