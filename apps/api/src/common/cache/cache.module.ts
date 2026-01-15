import { CacheModule as NestCacheModule } from "@nestjs/cache-manager"
import { Global, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PublicCacheInvalidationListener } from "./listeners/public-cache-invalidation.listener"
import { PublicCacheService } from "./services/public-cache.service"

@Global()
@Module({
  imports: [
    NestCacheModule.register({
      ttl: 5 * 60 * 1000, // Default 5 minutes
      max: 1000, // Max 1000 items in cache
    }),
    CrocovaLoggerModule.forFeature(["PublicCacheService", "PublicCacheInvalidationListener"]),
  ],
  providers: [PublicCacheService, PublicCacheInvalidationListener],
  exports: [PublicCacheService],
})
export class PublicCacheModule {}
