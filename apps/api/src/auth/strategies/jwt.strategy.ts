import { Injectable, UnauthorizedException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"

import { UsersService } from "../../users/services/users.service"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>("jwt.secret"),
    })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async validate(payload: any) {
    const user = await this.usersService.findById(payload.sub)

    if (!user) {
      throw new UnauthorizedException("User not found")
    }

    if (user.status !== "ACTIVE") {
      throw new UnauthorizedException("User account is not active")
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      image: user.image,
      currentOrganizationId: user.currentOrganizationId,
      timezone: user.timezone,
      timezoneId: user.timezoneId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }
}
