import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { S3Module } from "../s3/s3.module"
import { CareerPageController } from "./controllers/career-page.controller"
import { PublicCareerPageController } from "./controllers/public-career-page.controller"
import { CareerPageVersionsRepository } from "./repositories/career-page-versions.repository"
import { CareerPageRepository } from "./repositories/career-page.repository"
import { CareerPageVersionsService } from "./services/career-page-versions.service"
import { CareerPageService } from "./services/career-page.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["CareerPageService", "CareerPageVersionsService"]),
    OrganizationsModule,
    PermissionsModule,
    S3Module,
  ],
  controllers: [CareerPageController, PublicCareerPageController],
  providers: [
    CareerPageService,
    CareerPageVersionsService,
    CareerPageRepository,
    CareerPageVersionsRepository,
  ],
  exports: [CareerPageService, CareerPageVersionsService],
})
export class CareerPageModule {}
