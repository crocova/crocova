import { plainToClass, Transform } from "class-transformer"
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
  validateSync,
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

  // Encryption Configuration
  @ValidateIf((o) => o.NODE_ENV === "production")
  @IsNotEmpty({ message: "ENCRYPTION_KEY is required in production (64-char hex string)" })
  @IsString()
  ENCRYPTION_KEY?: string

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

  // Redis Configuration (for Bull queues)
  @ValidateIf((o) => o.NODE_ENV === "production")
  @IsNotEmpty({ message: "REDIS_URL is required in production" })
  @IsString()
  REDIS_URL?: string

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

  // AWS S3 Configuration
  @IsOptional()
  @IsString()
  AWS_S3_BUCKET?: string

  @ValidateIf((o) => !!o.AWS_S3_BUCKET)
  @IsNotEmpty({ message: "AWS_ACCESS_KEY_ID is required when AWS_S3_BUCKET is set" })
  @IsString()
  AWS_ACCESS_KEY_ID?: string

  @ValidateIf((o) => !!o.AWS_S3_BUCKET)
  @IsNotEmpty({ message: "AWS_SECRET_ACCESS_KEY is required when AWS_S3_BUCKET is set" })
  @IsString()
  AWS_SECRET_ACCESS_KEY?: string

  @IsOptional()
  @IsString()
  AWS_S3_REGION?: string

  @IsOptional()
  @IsString()
  AWS_S3_PUBLIC_URL?: string

  // AWS S3 Private Bucket Configuration
  // Uploads use presigned URLs, downloads stream through API
  @IsOptional()
  @IsString()
  AWS_S3_PRIVATE_BUCKET?: string

  @IsOptional()
  @IsString()
  AWS_S3_PRIVATE_REGION?: string

  // Expiration for upload presigned URLs (downloads stream through API, no expiration)
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @Min(60)
  @Max(604800) // Max 7 days
  AWS_PRESIGNED_URL_EXPIRATION?: number

  // reCAPTCHA Configuration
  @IsOptional()
  @IsString()
  RECAPTCHA_SECRET_KEY?: string

  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @Min(0)
  @Max(1)
  RECAPTCHA_SCORE_THRESHOLD?: number

  // API Docs Authentication
  @IsOptional()
  @IsString()
  DOCS_USERNAME?: string

  @ValidateIf((o) => !!o.DOCS_USERNAME)
  @IsNotEmpty({ message: "DOCS_PASSWORD is required when DOCS_USERNAME is set" })
  @IsString()
  DOCS_PASSWORD?: string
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
