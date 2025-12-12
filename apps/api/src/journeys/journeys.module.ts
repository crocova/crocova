import { forwardRef, Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { JourneyExecutionsController } from "./controllers/journey-executions.controller"
import { JourneysController } from "./controllers/journeys.controller"
// Execution engine
import { ExecutionModule } from "./execution/execution.module"
import { JourneyEventsRepository } from "./repositories/journey-events.repository"
import { JourneyExecutionsRepository } from "./repositories/journey-executions.repository"
import { JourneysRepository } from "./repositories/journeys.repository"
import { StepExecutionsRepository } from "./repositories/step-executions.repository"
import { JourneyEventsService } from "./services/journey-events.service"
import { JourneysService } from "./services/journeys.service"

@Module({
  imports: [forwardRef(() => OrganizationsModule), ExecutionModule],
  controllers: [JourneysController, JourneyExecutionsController],
  providers: [
    JourneysService,
    JourneysRepository,
    JourneyEventsService,
    JourneyEventsRepository,
    JourneyExecutionsRepository,
    StepExecutionsRepository,
  ],
  exports: [JourneysService, JourneyExecutionsRepository, StepExecutionsRepository],
})
export class JourneysModule {}
