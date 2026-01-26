import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { PrismaModule } from "../prisma/prisma.module"
import { OrganizationMembersController } from "./controllers/organization-members.controller"
import { OrganizationMembersRepository } from "./repositories/organization-members.repository"
import { OrganizationMembersService } from "./services/organization-members.service"

@Module({
  imports: [
    PrismaModule, // Required by repository
    CrocovaLoggerModule.forFeature(["OrganizationMembersService"]),
    OrganizationsModule,
    PermissionsModule,
  ],
  controllers: [OrganizationMembersController],
  providers: [OrganizationMembersService, OrganizationMembersRepository],
  exports: [OrganizationMembersService, OrganizationMembersRepository],
})
export class OrganizationMembersModule {}
