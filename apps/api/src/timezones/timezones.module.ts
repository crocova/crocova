import { Module } from "@nestjs/common"

import { PrismaModule } from "../prisma/prisma.module"
import { TimezonesController } from "./controllers/timezones.controller"
import { TimezonesRepository } from "./repositories/timezones.repository"
import { TimezonesService } from "./services/timezones.service"

@Module({
  imports: [PrismaModule],
  controllers: [TimezonesController],
  providers: [TimezonesService, TimezonesRepository],
  exports: [TimezonesService, TimezonesRepository],
})
export class TimezonesModule {}
