import { Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { ApplicantsRepository } from "./repositories/applicants.repository"
import { ApplicantsService } from "./services/applicants.service"

@Module({
  imports: [CrocovaLoggerModule.forFeature(["ApplicantsService"]), OrganizationsModule],
  providers: [ApplicantsService, ApplicantsRepository],
  exports: [ApplicantsService, ApplicantsRepository],
})
export class ApplicantsModule {}
