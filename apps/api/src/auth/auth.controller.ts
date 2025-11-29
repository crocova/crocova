import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Req,
  Res,
  UnauthorizedException,
  Headers,
  HttpCode,
  HttpStatus,
} from "@nestjs/common"
import { AuthService } from "./auth.service"
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger"
import { JwtAuthGuard } from "./jwt-auth.guard"
import { GoogleOAuthGuard } from "./guards/google-oauth.guard"
import { RefreshTokenGuard } from "./guards/refresh-token.guard"
import { UsersService } from "../users/users.service"
import { ConfigService } from "@nestjs/config"
import { Response } from "express"

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private configService: ConfigService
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
  @Post("refresh")
  @UseGuards(RefreshTokenGuard)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async refreshTokens(@Req() req: any) {
    const userId = req.user.sub
    const refreshToken = req.user.refreshToken

    return this.authService.refreshTokens(userId, refreshToken)
  }

  @ApiOperation({ summary: "Logout user" })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async logout(@Headers("authorization") auth: string, @Req() req: any) {
    const token = auth?.replace("Bearer ", "")
    await this.authService.logout(token, req.user.id, req)

    return { message: "Logged out successfully" }
  }

  @ApiOperation({ summary: "Validate session" })
  @Post("session")
  async validateSession(@Body() body: { sessionToken: string }) {
    const user = await this.authService.validateSession(body.sessionToken)

    if (!user) {
      throw new UnauthorizedException("Invalid session")
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        image: user.image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    }
  }

  @ApiOperation({ summary: "Get current user profile" })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("profile")
  getProfile(@Request() req) {
    return req.user
  }

  @ApiOperation({ summary: "Validate invitation for registration" })
  @Post("validate-invitation")
  async validateInvitation(@Body() body: { token: string; email: string }) {
    const isValid = await this.authService.validateInvitationAccess(body.token, body.email)

    return { isValid }
  }
}
