import { Global, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { EncryptionService } from "./services/encryption.service"

@Global()
@Module({
  imports: [CrocovaLoggerModule.forFeature(["EncryptionService"])],
  providers: [EncryptionService],
  exports: [EncryptionService],
})
export class CommonModule {}
