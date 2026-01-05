import { Body, Controller, Get, Param, Post } from "@nestjs/common"
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { ScheduleInterviewDto } from "../dto/create-interview.dto"
import { ScheduledInterviewDto, ScheduledInterviewWithParticipantsDto } from "../dto/interview.dto"
import { SchedulingService } from "../services/scheduling.service"

@ApiTags("booking")
@Controller("book")
export class BookingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  // eslint-disable-next-line crocova/no-unused-endpoints -- Public endpoint for candidate booking
  @Get(":token")
  @ApiOperation({ summary: "Get interview details by booking token (public)" })
  @ApiParam({ name: "token", description: "Booking token" })
  @ApiResponse({
    status: 200,
    description: "Interview details for booking",
    type: ScheduledInterviewWithParticipantsDto,
  })
  @ApiResponse({ status: 404, description: "Interview not found" })
  async getByToken(@Param("token") token: string): Promise<ScheduledInterviewWithParticipantsDto> {
    return this.schedulingService.findByBookingToken(token)
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Public endpoint for candidate booking
  @Post(":token")
  @ApiOperation({ summary: "Schedule interview using booking token (public)" })
  @ApiParam({ name: "token", description: "Booking token" })
  @ApiResponse({
    status: 200,
    description: "Interview scheduled",
    type: ScheduledInterviewDto,
  })
  @ApiResponse({ status: 400, description: "Invalid request or interview already scheduled" })
  @ApiResponse({ status: 404, description: "Interview not found" })
  async scheduleByToken(
    @Param("token") token: string,
    @Body() scheduleDto: ScheduleInterviewDto
  ): Promise<ScheduledInterviewDto> {
    return this.schedulingService.scheduleByToken(token, scheduleDto)
  }
}
