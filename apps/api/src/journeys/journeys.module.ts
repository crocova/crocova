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
import { JourneysService } from "./services/journeys.service"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["JourneysService"]),
    forwardRef(() => OrganizationsModule),
    DocumentsModule,
    ExecutionModule,
  ],
  controllers: [JourneysController, JourneyExecutionsController],
  providers: [JourneysService, JourneysRepository, JourneyEventsRepository],
  exports: [JourneysService],
})
export class JourneysModule {}
