import KeyvRedis from "@keyv/redis"
import { CacheModule as NestCacheModule } from "@nestjs/cache-manager"
import { Global, Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"

import { CrocovaLoggerModule } from "@crocova/logger"

import { Configuration } from "../../config/configuration"
import { PublicCacheInvalidationListener } from "./listeners/public-cache-invalidation.listener"
import { PublicCacheService } from "./services/public-cache.service"

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService<Configuration>) => {
        const redisUrl = configService.get("redis.url", { infer: true })

        if (!redisUrl) {
          throw new Error("REDIS_URL environment variable is required")
        }

        return {
          stores: [new KeyvRedis(redisUrl)],
          ttl: 5 * 60 * 1000, // Default 5 minutes
        }
      },
    } as Parameters<typeof NestCacheModule.registerAsync>[0]),
    CrocovaLoggerModule.forFeature(["PublicCacheService", "PublicCacheInvalidationListener"]),
  ],
  providers: [PublicCacheService, PublicCacheInvalidationListener],
  exports: [PublicCacheService],
})
export class PublicCacheModule {}
