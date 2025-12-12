import {
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Request,
  Res,
  UseGuards,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"
import { Response } from "express"

import { UserDto } from "../../users/dtos/user.dto"
import { AuthTokensDto, LogoutResponseDto } from "../dtos"
import { GoogleOAuthGuard } from "../guards/google-oauth.guard"
import { JwtAuthGuard } from "../guards/jwt-auth.guard"
import { RefreshTokenGuard } from "../guards/refresh-token.guard"
import { AuthService } from "../services/auth.service"

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService
  ) {}

  @ApiOperation({ summary: "Google OAuth login" })
  @Get("google")
  @UseGuards(GoogleOAuthGuard)
  async googleAuth() {
    // Guard redirects to Google
  }

  @ApiOperation({ summary: "Google OAuth callback" })
  @Get("google/callback")
  @UseGuards(GoogleOAuthGuard)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async googleAuthRedirect(@Req() req: any, @Res() res: Response) {
    const result = await this.authService.googleLogin(req.user, req)

    // Redirect to frontend with tokens
    const frontendUrl = this.configService.get<string>("app.frontendUrl")
    const params = new URLSearchParams({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    })

    res.redirect(`${frontendUrl}/auth/callback?${params.toString()}`)
  }

  @ApiOperation({ summary: "Refresh access token" })
  @ApiResponse({
    status: 200,
    description: "Tokens refreshed successfully",
    type: AuthTokensDto,
  })
  @ApiResponse({ status: 401, description: "Invalid refresh token" })
  @Post("refresh")
  @UseGuards(RefreshTokenGuard)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async refreshTokens(@Req() req: any): Promise<AuthTokensDto> {
    const userId = req.user.sub
    const refreshToken = req.user.refreshToken

    return this.authService.refreshTokens(userId, refreshToken)
  }

  @ApiOperation({ summary: "Logout user" })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: "Logged out successfully",
    type: LogoutResponseDto,
  })
  @UseGuards(JwtAuthGuard)
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(
    @Headers("authorization") auth: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Req() req: any
  ): Promise<LogoutResponseDto> {
    const token = auth?.replace("Bearer ", "")
    await this.authService.logout(token, req.user.id, req)

    return { message: "Logged out successfully" }
  }

  @ApiOperation({ summary: "Get current user profile" })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: "User profile",
    type: UserDto,
  })
  @UseGuards(JwtAuthGuard)
  @Get("profile")
  getProfile(@Request() req): UserDto {
    return req.user
  }
}
