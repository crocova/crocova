import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationMembersModule } from "../organization-members/organization-members.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { TimezonesModule } from "../timezones/timezones.module"
import { UsersController } from "./controllers/users.controller"
import { AccountsRepository } from "./repositories/accounts.repository"
import { UsersRepository } from "./repositories/users.repository"
import { UsersService } from "./services/users.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["UsersService"]),
    OrganizationMembersModule,
    OrganizationsModule,
    TimezonesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, AccountsRepository],
  exports: [UsersService, AccountsRepository],
})
export class UsersModule {}
