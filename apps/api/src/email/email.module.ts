import { Global, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { UsersModule } from "../users/users.module"
import { EmailService } from "./email.service"
import { GmailService } from "./gmail.service"

@Global()
@Module({
  imports: [UsersModule, CrocovaLoggerModule.forFeature(["EmailService", "GmailService"])],
  providers: [EmailService, GmailService],
  exports: [EmailService, GmailService],
})
export class EmailModule {}
