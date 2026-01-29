import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { RolesModule } from "../roles/roles.module"
import { TimezonesModule } from "../timezones/timezones.module"
import { AdminController } from "./controllers/admin.controller"
import { AdminRepository } from "./repositories/admin.repository"
import { AdminService } from "./services/admin.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["AdminService"]),
    OrganizationsModule,
    RolesModule,
    TimezonesModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, AdminRepository],
  exports: [AdminService],
})
export class AdminModule {}
