import { Module } from "@nestjs/common"
import { AdminService } from "./services/admin.service"
import { AdminController } from "./controllers/admin.controller"
import { AdminRepository } from "./repositories/admin.repository"
import { OrganizationsModule } from "../organizations/organizations.module"

@Module({
  imports: [OrganizationsModule],
  controllers: [AdminController],
  providers: [AdminService, AdminRepository],
  exports: [AdminService],
})
export class AdminModule {}
