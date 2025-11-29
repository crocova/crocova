import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common"
import { UsersService } from "./users.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"

@ApiTags("Users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: "Get all users" })
  @Get()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findAll(@Request() req: any) {
    // Only admins can see all users
    if (req.user.role !== "ADMIN") {
      throw new ForbiddenException("Only administrators can view all users")
    }
    return this.usersService.findAll()
  }

  @ApiOperation({ summary: "Get user by ID" })
  @Get(":id")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findOne(@Param("id") id: string, @Request() req: any) {
    // Users can view their own profile, admins can view any
    if (req.user.id !== id && req.user.role !== "ADMIN") {
      throw new ForbiddenException("You can only view your own profile")
    }

    const user = await this.usersService.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    // Remove sensitive fields
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
    const { password, ...result } = user as any
    return result
  }

  @ApiOperation({ summary: "Update user" })
  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body()
    updateUserDto: {
      name?: string
      email?: string
      image?: string
      role?: "USER" | "ADMIN"
      status?: "ACTIVE" | "INACTIVE" | "PENDING"
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Request() req: any
  ) {
    // Users can update their own profile (limited fields)
    // Admins can update any user
    if (req.user.id !== id && req.user.role !== "ADMIN") {
      throw new ForbiddenException("You can only update your own profile")
    }

    // Non-admins cannot change role or status
    if (req.user.role !== "ADMIN") {
      delete updateUserDto.role
      delete updateUserDto.status
    }

    const user = await this.usersService.update(id, updateUserDto)

    // Remove sensitive fields
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
    const { password, ...result } = user as any
    return result
  }

  @ApiOperation({ summary: "Delete user" })
  @Delete(":id")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async remove(@Param("id") id: string, @Request() req: any) {
    // Only admins can delete users
    if (req.user.role !== "ADMIN") {
      throw new ForbiddenException("Only administrators can delete users")
    }

    // Prevent self-deletion
    if (req.user.id === id) {
      throw new ForbiddenException("You cannot delete your own account")
    }

    await this.usersService.delete(id)
    return { message: "User deleted successfully" }
  }
}
