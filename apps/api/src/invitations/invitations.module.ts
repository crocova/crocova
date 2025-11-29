import { Module, forwardRef } from "@nestjs/common"
import { InvitationsService } from "./services/invitations.service"
import { InvitationsController } from "./controllers/invitations.controller"
import { InvitationsRepository } from "./repositories/invitations.repository"
import { UsersModule } from "../users/users.module"

@Module({
  imports: [forwardRef(() => UsersModule)],
  controllers: [InvitationsController],
  providers: [InvitationsService, InvitationsRepository],
  exports: [InvitationsService],
})
export class InvitationsModule {}
