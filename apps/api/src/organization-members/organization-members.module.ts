import { Module } from "@nestjs/common"
import { OrganizationMembersService } from "./services/organization-members.service"
import { OrganizationMembersController } from "./controllers/organization-members.controller"
import { OrganizationMembersRepository } from "./repositories/organization-members.repository"
import { OrganizationsModule } from "../organizations/organizations.module"

@Module({
  imports: [OrganizationsModule],
  controllers: [OrganizationMembersController],
  providers: [OrganizationMembersService, OrganizationMembersRepository],
  exports: [OrganizationMembersService],
})
export class OrganizationMembersModule {}
