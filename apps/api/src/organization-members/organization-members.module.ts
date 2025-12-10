import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { OrganizationMembersController } from "./controllers/organization-members.controller"
import { OrganizationMembersRepository } from "./repositories/organization-members.repository"
import { OrganizationMembersService } from "./services/organization-members.service"

@Module({
  imports: [OrganizationsModule],
  controllers: [OrganizationMembersController],
  providers: [OrganizationMembersService, OrganizationMembersRepository],
  exports: [OrganizationMembersService, OrganizationMembersRepository],
})
export class OrganizationMembersModule {}
