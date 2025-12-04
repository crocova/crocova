import { Module } from "@nestjs/common"

import { PrismaModule } from "../prisma/prisma.module"
import { LocationsController } from "./controllers/locations.controller"
import { LocationsRepository } from "./repositories/locations.repository"
import { LocationsService } from "./services/locations.service"

@Module({
  imports: [PrismaModule],
  controllers: [LocationsController],
  providers: [LocationsService, LocationsRepository],
  exports: [LocationsService],
})
export class LocationsModule {}
