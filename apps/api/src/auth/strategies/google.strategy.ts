import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PassportStrategy } from "@nestjs/passport"
import { Strategy, VerifyCallback } from "passport-google-oauth20"

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.get("GOOGLE_CLIENT_ID"),
      clientSecret: configService.get("GOOGLE_CLIENT_SECRET"),
      callbackURL:
        configService.get("GOOGLE_CALLBACK_URL") || "http://localhost:4000/auth/google/callback",
      scope: ["email", "profile"],
    })
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback
  ): Promise<any> {
    /* eslint-enable @typescript-eslint/no-explicit-any */
    const { name, emails, photos, id } = profile
    const user = {
      provider: "google",
      providerId: id,
      email: emails[0].value,
      name: name.givenName + " " + name.familyName,
      firstName: name.givenName,
      lastName: name.familyName,
      picture: photos[0].value,
      accessToken,
      refreshToken,
    }
    done(null, user)
  }
}
