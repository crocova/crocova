import { plainToClass, Transform } from "class-transformer"
import {
  IsString,
  IsNumber,
  IsOptional,
  validateSync,
  IsEnum,
  IsNotEmpty,
  ValidateIf,
  IsEmail,
  Min,
  Max,
} from "class-validator"

enum Environment {
  Development = "development",
  Production = "production",
  Test = "test",
}

export class EnvironmentVariables {
  // Server Configuration
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @Min(1)
  @Max(65535)
  PORT?: number

  @IsOptional()
  @IsEnum(Environment)
  NODE_ENV?: Environment

  // Database Configuration
  @ValidateIf((o) => o.NODE_ENV === "production")
  @IsNotEmpty({ message: "DATABASE_URL is required in production" })
  @IsString()
  DATABASE_URL?: string

  // JWT Configuration
  @ValidateIf((o) => o.NODE_ENV === "production")
  @IsNotEmpty({ message: "JWT_SECRET is required in production" })
  @IsString()
  JWT_SECRET?: string

  @ValidateIf((o) => o.NODE_ENV === "production")
  @IsNotEmpty({ message: "JWT_REFRESH_SECRET is required in production" })
  @IsString()
  JWT_REFRESH_SECRET?: string

  @IsOptional()
  @IsString()
  JWT_EXPIRES_IN?: string

  @IsOptional()
  @IsString()
  JWT_REFRESH_EXPIRES_IN?: string

  // Email Configuration
  @IsOptional()
  @IsString()
  RESEND_API_KEY?: string

  @IsOptional()
  @IsEmail()
  EMAIL_FROM?: string

  @IsOptional()
  @IsEmail()
  RESEND_FROM_EMAIL?: string

  // Google OAuth Configuration
  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_ID?: string

  @ValidateIf((o) => !!o.GOOGLE_CLIENT_ID)
  @IsNotEmpty({ message: "GOOGLE_CLIENT_SECRET is required when GOOGLE_CLIENT_ID is set" })
  @IsString()
  GOOGLE_CLIENT_SECRET?: string

  @IsOptional()
  @IsString()
  GOOGLE_CALLBACK_URL?: string

  // App Configuration
  @IsOptional()
  @IsString()
  APP_NAME?: string

  @IsOptional()
  @IsString()
  ADMIN_WHITELIST?: string

  @IsOptional()
  @IsString()
  FRONTEND_URL?: string
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  })

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
    whitelist: true,
    forbidNonWhitelisted: false,
  })

  if (errors.length > 0) {
    const errorMessages = errors
      .map((error) => {
        const property = error.property
        const constraints = error.constraints
        if (constraints) {
          const messages = Object.values(constraints)
          return `${property}: ${messages.join(", ")}`
        }
        return ""
      })
      .filter(Boolean)
      .join("\n")

    throw new Error(`Configuration validation error:\n${errorMessages}`)
  }

  return validatedConfig
}
