import { forwardRef, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { EmailTemplatesController } from "./controllers/email-templates.controller"
import { EmailTemplateEventsRepository } from "./repositories/email-template-events.repository"
import { EmailTemplateUsagesRepository } from "./repositories/email-template-usages.repository"
import { EmailTemplatesRepository } from "./repositories/email-templates.repository"
import { EmailTemplateEventsService } from "./services/email-template-events.service"
import { EmailTemplatesService } from "./services/email-templates.service"
import { TemplateReferenceRegistry } from "./services/template-reference-registry"

@Module({
  imports: [
    forwardRef(() => OrganizationsModule),
    PermissionsModule,
    CrocovaLoggerModule.forFeature([
      "EmailTemplatesService",
      "EmailTemplateEventsService",
      "TemplateReferenceRegistry",
    ]),
  ],
  controllers: [EmailTemplatesController],
  providers: [
    EmailTemplatesService,
    EmailTemplatesRepository,
    EmailTemplateEventsService,
    EmailTemplateEventsRepository,
    EmailTemplateUsagesRepository,
    TemplateReferenceRegistry,
  ],
  exports: [EmailTemplatesService, EmailTemplateUsagesRepository, TemplateReferenceRegistry],
})
export class EmailTemplatesModule {}
