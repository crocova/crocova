import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common"
import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger"

import { AvailableSlotDto } from "../../availability/dto/availability.dto"
import { GetBookingSlotsQueryDto } from "../../availability/dto/get-available-slots.dto"
import { SlotGenerationService } from "../../availability/services/slot-generation.service"
import { ScheduleInterviewDto } from "../dto/create-interview.dto"
import { ScheduledInterviewDto, ScheduledInterviewWithParticipantsDto } from "../dto/interview.dto"
import { SchedulingService } from "../services/scheduling.service"

@ApiTags("booking")
@Controller("book")
export class BookingController {
  constructor(
    private readonly schedulingService: SchedulingService,
    private readonly slotGenerationService: SlotGenerationService
  ) {}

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

  @Get(":token/slots")
  @ApiOperation({ summary: "Get available slots for booking (public)" })
  @ApiParam({ name: "token", description: "Booking token" })
  @ApiQuery({ name: "startDate", description: "Start date (ISO 8601)" })
  @ApiQuery({ name: "endDate", description: "End date (ISO 8601)", required: false })
  @ApiQuery({ name: "timezone", description: "Timezone for results", required: false })
  @ApiResponse({
    status: 200,
    description: "List of available slots",
    type: [AvailableSlotDto],
  })
  @ApiResponse({ status: 404, description: "Booking not found" })
  async getAvailableSlots(
    @Param("token") token: string,
    @Query() query: GetBookingSlotsQueryDto
  ): Promise<AvailableSlotDto[]> {
    return this.slotGenerationService.getBookingSlots(token, query)
  }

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
