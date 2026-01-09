import { Controller, Get } from "@nestjs/common"
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"

import { TimezoneGroupDto } from "../dto/timezone.dto"
import { TimezonesService } from "../services/timezones.service"

@ApiTags("timezones")
@Controller("timezones")
export class TimezonesController {
  constructor(private readonly timezonesService: TimezonesService) {}

  @Get("grouped")
  @ApiOperation({ summary: "Get all timezones grouped by region" })
  @ApiResponse({
    status: 200,
    description: "Timezones grouped by region",
    type: [TimezoneGroupDto],
  })
  async findAllGrouped(): Promise<TimezoneGroupDto[]> {
    return this.timezonesService.findAllGrouped()
  }
}
