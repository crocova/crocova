import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { AdminController } from "./controllers/admin.controller"
import { AdminRepository } from "./repositories/admin.repository"
import { AdminService } from "./services/admin.service"

@Module({
  imports: [OrganizationsModule],
  controllers: [AdminController],
  providers: [AdminService, AdminRepository],
  exports: [AdminService],
})
export class AdminModule {}
