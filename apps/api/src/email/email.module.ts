import { Global, Module } from "@nestjs/common"

import { UsersModule } from "../users/users.module"
import { EmailService } from "./email.service"
import { GmailService } from "./gmail.service"

@Global()
@Module({
  imports: [UsersModule],
  providers: [EmailService, GmailService],
  exports: [EmailService, GmailService],
})
export class EmailModule {}
