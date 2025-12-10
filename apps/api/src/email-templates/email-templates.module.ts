import { forwardRef, Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { EmailTemplatesController } from "./controllers/email-templates.controller"
import { EmailTemplateEventsRepository } from "./repositories/email-template-events.repository"
import { EmailTemplatesRepository } from "./repositories/email-templates.repository"
import { EmailTemplateEventsService } from "./services/email-template-events.service"
import { EmailTemplatesService } from "./services/email-templates.service"

@Module({
  imports: [forwardRef(() => OrganizationsModule)],
  controllers: [EmailTemplatesController],
  providers: [
    EmailTemplatesService,
    EmailTemplatesRepository,
    EmailTemplateEventsService,
    EmailTemplateEventsRepository,
  ],
  exports: [EmailTemplatesService],
})
export class EmailTemplatesModule {}
