// Configuration interfaces
export interface DatabaseConfig {
  url: string
}

export interface JwtConfig {
  secret: string
  refreshSecret: string
  expiresIn: string
  refreshExpiresIn: string
}

export interface ServerConfig {
  port: number
  nodeEnv: string
  isDev: boolean
  isProd: boolean
  isTest: boolean
}

export interface EmailConfig {
  apiKey: string
  fromEmail: string
}

export interface GoogleAuthConfig {
  clientId: string
  clientSecret: string
  callbackUrl: string
}

export interface DocsConfig {
  username: string
  password: string
  enabled: boolean
}

export interface AppConfig {
  name: string
  adminWhitelist: string[]
  superadminWhitelist: string[]
  frontendUrl: string
  version: string
  docs: DocsConfig
}

export interface S3Config {
  bucket: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  endpoint?: string
  publicUrl: string
}

export interface PrivateS3Config {
  bucket: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  presignedUrlExpiration: number
  endpoint?: string
}

export interface RedisConfig {
  url: string
}

export interface Configuration {
  server: ServerConfig
  database: DatabaseConfig
  jwt: JwtConfig
  email: EmailConfig
  google: GoogleAuthConfig | null
  app: AppConfig
  s3: S3Config | null
  privateS3: PrivateS3Config | null
  redis: RedisConfig
}

export function getConfiguration(): Configuration {
  const nodeEnv = process.env.NODE_ENV || "development"
  const isDev = nodeEnv === "development"
  const isProd = nodeEnv === "production"
  const isTest = nodeEnv === "test"

  // Parse admin whitelist
  const adminWhitelist = process.env.ADMIN_WHITELIST
    ? process.env.ADMIN_WHITELIST.split(",").map((email) => email.trim())
    : []

  // Parse superadmin whitelist
  const superadminWhitelist = process.env.SUPERADMIN_WHITELIST
    ? process.env.SUPERADMIN_WHITELIST.split(",").map((email) => email.trim())
    : []

  const config: Configuration = {
    server: {
      port: parseInt(process.env.PORT || "4000", 10),
      nodeEnv,
      isDev,
      isProd,
      isTest,
    },
    database: {
      url: process.env.DATABASE_URL || "",
    },
    jwt: {
      secret: process.env.JWT_SECRET || (isDev ? "dev-secret-key" : ""),
      refreshSecret: process.env.JWT_REFRESH_SECRET || (isDev ? "dev-refresh-secret" : ""),
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
    },
    email: {
      apiKey: process.env.RESEND_API_KEY || "",
      fromEmail: process.env.EMAIL_FROM || process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
    },
    google: process.env.GOOGLE_CLIENT_ID
      ? {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
          callbackUrl:
            process.env.GOOGLE_CALLBACK_URL || "http://localhost:4000/auth/google/callback",
        }
      : null,
    app: {
      name: process.env.APP_NAME || "Crocova",
      adminWhitelist,
      superadminWhitelist,
      frontendUrl: process.env.FRONTEND_URL || "http://localhost:3003",
      version: process.env.npm_package_version || "1.0.0",
      docs: {
        username: process.env.DOCS_USERNAME || "",
        password: process.env.DOCS_PASSWORD || "",
        enabled: !!(process.env.DOCS_USERNAME && process.env.DOCS_PASSWORD),
      },
    },
    s3: process.env.AWS_S3_BUCKET
      ? {
          bucket: process.env.AWS_S3_BUCKET,
          region: process.env.AWS_S3_REGION || "us-east-1",
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
          endpoint: process.env.AWS_S3_ENDPOINT || undefined,
          publicUrl:
            process.env.AWS_S3_PUBLIC_URL ||
            `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_S3_REGION || "us-east-1"}.amazonaws.com`,
        }
      : null,
    privateS3: process.env.AWS_S3_PRIVATE_BUCKET
      ? {
          bucket: process.env.AWS_S3_PRIVATE_BUCKET,
          region: process.env.AWS_S3_PRIVATE_REGION || process.env.AWS_S3_REGION || "us-east-1",
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
          presignedUrlExpiration: (() => {
            const parsed = parseInt(process.env.AWS_PRESIGNED_URL_EXPIRATION || "3600", 10)
            return Number.isFinite(parsed) ? parsed : 3600
          })(),
          endpoint: process.env.AWS_S3_ENDPOINT || undefined,
        }
      : null,
    redis: {
      url: process.env.REDIS_URL || "",
    },
  }

  return config
}

// Default export for NestJS ConfigModule
export default () => getConfiguration()
