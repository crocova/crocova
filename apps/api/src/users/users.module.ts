import { Module } from "@nestjs/common"

import { UsersController } from "./controllers/users.controller"
import { AccountsRepository } from "./repositories/accounts.repository"
import { UsersRepository } from "./repositories/users.repository"
import { UsersService } from "./services/users.service"

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, AccountsRepository],
  exports: [UsersService],
})
export class UsersModule {}
