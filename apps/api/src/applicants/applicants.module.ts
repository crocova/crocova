import { Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { ApplicantsRepository } from "./repositories/applicants.repository"
import { ApplicantsService } from "./services/applicants.service"

@Module({
  imports: [OrganizationsModule],
  providers: [ApplicantsService, ApplicantsRepository],
  exports: [ApplicantsService, ApplicantsRepository],
})
export class ApplicantsModule {}
