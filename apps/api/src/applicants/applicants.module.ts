import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { ApplicantsController } from "./controllers/applicants.controller"
import { ApplicantsRepository } from "./repositories/applicants.repository"
import { ApplicantsService } from "./services/applicants.service"

@Module({
  imports: [OrganizationsModule],
  controllers: [ApplicantsController],
  providers: [ApplicantsService, ApplicantsRepository],
  exports: [ApplicantsService, ApplicantsRepository],
})
export class ApplicantsModule {}
