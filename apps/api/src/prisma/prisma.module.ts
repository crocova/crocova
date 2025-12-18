import { Global, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { PrismaService } from "./prisma.service"

@Global()
@Module({
  imports: [CrocovaLoggerModule.forFeature(["PrismaService"])],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
