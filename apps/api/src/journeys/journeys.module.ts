import { forwardRef, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { DocumentsModule } from "../documents/documents.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { JourneyExecutionsController } from "./controllers/journey-executions.controller"
import { JourneysController } from "./controllers/journeys.controller"
// Execution engine
import { ExecutionModule } from "./execution/execution.module"
import { JourneyEventsRepository } from "./repositories/journey-events.repository"
import { JourneysRepository } from "./repositories/journeys.repository"
import { CriteriaExtractionService } from "./services/criteria-extraction.service"
import { JourneysService } from "./services/journeys.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["JourneysService", "CriteriaExtractionService"]),
    forwardRef(() => OrganizationsModule),
    DocumentsModule,
    ExecutionModule,
  ],
  controllers: [JourneysController, JourneyExecutionsController],
  providers: [
    JourneysService,
    JourneysRepository,
    JourneyEventsRepository,
    CriteriaExtractionService,
  ],
  exports: [JourneysService, CriteriaExtractionService],
})
export class JourneysModule {}
