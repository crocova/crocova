import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { S3Service } from "./services/s3.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["S3Service"])],
  providers: [S3Service],
  exports: [S3Service],
})
export class S3Module {}
