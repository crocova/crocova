import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { S3Module } from "../s3/s3.module"
import { CareerPageController } from "./controllers/career-page.controller"
import { PublicCareerPageController } from "./controllers/public-career-page.controller"
import { CareerPageRepository } from "./repositories/career-page.repository"
import { CareerPageService } from "./services/career-page.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["CareerPageService"]), OrganizationsModule, S3Module],
  controllers: [CareerPageController, PublicCareerPageController],
  providers: [CareerPageService, CareerPageRepository],
  exports: [CareerPageService],
})
export class CareerPageModule {}
