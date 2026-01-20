import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PassportStrategy } from "@nestjs/passport"
import { Strategy, VerifyCallback } from "passport-google-oauth20"

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.getOrThrow<string>("GOOGLE_CLIENT_ID"),
      clientSecret: configService.getOrThrow<string>("GOOGLE_CLIENT_SECRET"),
      callbackURL:
        configService.get("GOOGLE_CALLBACK_URL") || "http://localhost:4000/auth/google/callback",
      scope: [
        "email",
        "profile",
        "https://www.googleapis.com/auth/gmail.send",
        "https://www.googleapis.com/auth/calendar.events", // Read/write calendar events
        "https://www.googleapis.com/auth/calendar.freebusy", // Read free/busy information
      ],
    })
  }

  // Override to add access_type and prompt to Google authorization URL
  // This ensures we get a refresh token on every authorization
  authorizationParams(): { [key: string]: string } {
    return {
      access_type: "offline",
      prompt: "consent",
    }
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
