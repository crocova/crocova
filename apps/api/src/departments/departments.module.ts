import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { DepartmentsController } from "./controllers/departments.controller"
import { DepartmentsRepository } from "./repositories/departments.repository"
import { DepartmentsService } from "./services/departments.service"

@Module({
  imports: [OrganizationsModule],
  controllers: [DepartmentsController],
  providers: [DepartmentsService, DepartmentsRepository],
  exports: [DepartmentsService],
})
export class DepartmentsModule {}
