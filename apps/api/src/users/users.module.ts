import { Module } from "@nestjs/common"
import { UsersService } from "./services/users.service"
import { UsersController } from "./controllers/users.controller"
import { UsersRepository } from "./repositories/users.repository"
import { AccountsRepository } from "./repositories/accounts.repository"

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, AccountsRepository],
  exports: [UsersService],
})
export class UsersModule {}
