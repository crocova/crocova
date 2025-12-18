import { forwardRef, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { UsersModule } from "../users/users.module"
import { InvitationsController } from "./controllers/invitations.controller"
import { InvitationsRepository } from "./repositories/invitations.repository"
import { InvitationsService } from "./services/invitations.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["InvitationsService"]), forwardRef(() => UsersModule)],
  controllers: [InvitationsController],
  providers: [InvitationsService, InvitationsRepository],
  exports: [InvitationsService],
})
export class InvitationsModule {}
