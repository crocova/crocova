import { forwardRef, Module, OnModuleInit } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { DocumentsModule } from "../documents/documents.module"
import { EmailTemplatesModule } from "../email-templates/email-templates.module"
import { TemplateReferenceRegistry } from "../email-templates/services/template-reference-registry"
import { OrganizationsModule } from "../organizations/organizations.module"
import { PermissionsModule } from "../permissions/permissions.module"
import { PrismaModule } from "../prisma/prisma.module"
import { JourneyExecutionsController } from "./controllers/journey-executions.controller"
import { JourneysController } from "./controllers/journeys.controller"
// Execution engine
import { ExecutionModule } from "./execution/execution.module"
import { JourneyEventsRepository } from "./repositories/journey-events.repository"
import { JourneysRepository } from "./repositories/journeys.repository"
import { CriteriaExtractionService } from "./services/criteria-extraction.service"
import { JourneyTemplateReferenceProvider } from "./services/journey-template-reference.provider"
import { JourneysService } from "./services/journeys.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature([
      "JourneysService",
      "CriteriaExtractionService",
      "JourneyTemplateReferenceProvider",
    ]),
    forwardRef(() => OrganizationsModule),
    PermissionsModule,
    PrismaModule,
    DocumentsModule,
    EmailTemplatesModule,
    ExecutionModule,
  ],
  controllers: [JourneysController, JourneyExecutionsController],
  providers: [
    JourneysService,
    JourneysRepository,
    JourneyEventsRepository,
    CriteriaExtractionService,
    JourneyTemplateReferenceProvider,
  ],
  exports: [JourneysService, CriteriaExtractionService],
})
export class JourneysModule implements OnModuleInit {
  constructor(
    private readonly templateReferenceRegistry: TemplateReferenceRegistry,
    private readonly journeyTemplateReferenceProvider: JourneyTemplateReferenceProvider
  ) {}

  onModuleInit(): void {
    // Register the journey template reference provider with the central registry
    this.templateReferenceRegistry.registerProvider(this.journeyTemplateReferenceProvider)
  }
}
