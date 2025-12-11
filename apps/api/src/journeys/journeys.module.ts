import { forwardRef, Module } from "@nestjs/common"

import { OrganizationsModule } from "../organizations/organizations.module"
import { JourneysController } from "./controllers/journeys.controller"
import { JourneyEventsRepository } from "./repositories/journey-events.repository"
import { JourneysRepository } from "./repositories/journeys.repository"
import { JourneyEventsService } from "./services/journey-events.service"
import { JourneysService } from "./services/journeys.service"

@Module({
  imports: [forwardRef(() => OrganizationsModule)],
  controllers: [JourneysController],
  providers: [JourneysService, JourneysRepository, JourneyEventsService, JourneyEventsRepository],
  exports: [JourneysService],
})
export class JourneysModule {}
