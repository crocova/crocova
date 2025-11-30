import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { MessageResponseDto } from "../../common/dtos/success-response.dto"
import { UpdateUserDto } from "../dtos/update-user.dto"
import { UserDto } from "../dtos/user.dto"
import { UsersService } from "../services/users.service"

@ApiTags("Users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: "Get all users (admin only)" })
  @ApiResponse({ status: 200, type: [UserDto], description: "List of all users" })
  @ApiResponse({ status: 403, description: "Forbidden - admin access required" })
  @Get()
  async findAll(@Request() req: { user: UserDto }): Promise<UserDto[]> {
    // Only admins can see all users
    if (req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
      throw new ForbiddenException("Only administrators can view all users")
    }
    return this.usersService.findAll()
  }

  @ApiOperation({ summary: "Get user by ID" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({ status: 200, type: UserDto, description: "User found" })
  @ApiResponse({ status: 403, description: "Forbidden - can only view own profile" })
  @ApiResponse({ status: 404, description: "User not found" })
  @Get(":id")
  async findOne(@Param("id") id: string, @Request() req: { user: UserDto }): Promise<UserDto> {
    // Users can view their own profile, admins can view any
    if (req.user.id !== id && req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
      throw new ForbiddenException("You can only view your own profile")
    }

    const user = await this.usersService.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    return user
  }

  @ApiOperation({ summary: "Update user" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({ status: 200, type: UserDto, description: "User updated successfully" })
  @ApiResponse({ status: 403, description: "Forbidden - can only update own profile" })
  @ApiResponse({ status: 404, description: "User not found" })
  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: { user: UserDto }
  ): Promise<UserDto> {
    // Users can update their own profile (limited fields)
    // Admins can update any user
    if (req.user.id !== id && req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
      throw new ForbiddenException("You can only update your own profile")
    }

    // Non-admins cannot change role or status
    if (req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
      delete updateUserDto.role
      delete updateUserDto.status
    }

    return this.usersService.update(id, updateUserDto)
  }

  @ApiOperation({ summary: "Delete user (admin only)" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({ status: 200, type: MessageResponseDto, description: "User deleted successfully" })
  @ApiResponse({ status: 403, description: "Forbidden - admin access required" })
  @ApiResponse({ status: 404, description: "User not found" })
  @Delete(":id")
  async remove(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<MessageResponseDto> {
    // Only admins can delete users
    if (req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
      throw new ForbiddenException("Only administrators can delete users")
    }

    // Prevent self-deletion
    if (req.user.id === id) {
      throw new ForbiddenException("You cannot delete your own account")
    }

    await this.usersService.delete(id)
    return MessageResponseDto.create("User deleted successfully")
  }
}
