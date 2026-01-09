import { Body, Controller, Get, Param, Post } from "@nestjs/common"
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import {
  InterviewForResponseDto,
  ParticipantResponseResultDto,
  RespondToInterviewDto,
} from "../dto/participant-response.dto"
import { SchedulingService } from "../services/scheduling.service"

/**
 * Public controller for interview participant responses.
 * Uses response tokens sent via email to identify participants.
 */
@ApiTags("interview-response")
@Controller("respond")
export class ParticipantResponseController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Get(":token")
  @ApiOperation({ summary: "Get interview details by response token (public)" })
  @ApiParam({ name: "token", description: "Response token from email" })
  @ApiResponse({
    status: 200,
    description: "Interview details for response",
    type: InterviewForResponseDto,
  })
  @ApiResponse({ status: 404, description: "Invalid or expired token" })
  async getByToken(@Param("token") token: string): Promise<InterviewForResponseDto> {
    return this.schedulingService.getInterviewByResponseToken(token)
  }

  @Post(":token")
  @ApiOperation({ summary: "Submit response to interview invitation (public)" })
  @ApiParam({ name: "token", description: "Response token from email" })
  @ApiResponse({
    status: 200,
    description: "Response submitted successfully",
    type: ParticipantResponseResultDto,
  })
  @ApiResponse({ status: 400, description: "Invalid status or interview already completed" })
  @ApiResponse({ status: 404, description: "Invalid or expired token" })
  async respond(
    @Param("token") token: string,
    @Body() data: RespondToInterviewDto
  ): Promise<ParticipantResponseResultDto> {
    return this.schedulingService.respondToInterview(token, data)
  }
}
