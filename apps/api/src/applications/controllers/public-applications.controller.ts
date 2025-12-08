import { Body, Controller, Get, HttpCode, Param, Post, Query } from "@nestjs/common"
import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger"

import { ApplicationDto, PublicApplicationStatusDto } from "../dtos/application.dto"
import { CreateApplicationDto } from "../dtos/create-application.dto"
import { ApplicationsService } from "../services/applications.service"

@ApiTags("public-applications")
@Controller("public/applications")
export class PublicApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @ApiOperation({ summary: "Submit a job application" })
  @ApiResponse({
    status: 201,
    description: "Application submitted successfully",
    type: ApplicationDto,
  })
  @ApiResponse({ status: 404, description: "Job posting not found or not published" })
  @ApiResponse({ status: 409, description: "Already applied to this job posting" })
  async create(@Body() createDto: CreateApplicationDto): Promise<ApplicationDto> {
    return this.applicationsService.create(createDto)
  }

  @Get("status")
  @ApiOperation({ summary: "Check application status by email" })
  @ApiQuery({ name: "email", required: true, description: "Applicant email address" })
  @ApiResponse({
    status: 200,
    description: "List of application statuses",
    type: [PublicApplicationStatusDto],
  })
  async checkStatus(@Query("email") email: string): Promise<PublicApplicationStatusDto[]> {
    return this.applicationsService.findPublicByEmail(email)
  }

  @Post(":applicationId/withdraw")
  @HttpCode(200)
  @ApiOperation({ summary: "Withdraw an application" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiResponse({
    status: 200,
    description: "Application withdrawn successfully",
    type: ApplicationDto,
  })
  @ApiResponse({ status: 400, description: "Cannot withdraw application in current status" })
  @ApiResponse({ status: 404, description: "Application not found" })
  async withdraw(
    @Param("applicationId") applicationId: string,
    @Body("reason") reason?: string
  ): Promise<ApplicationDto> {
    return this.applicationsService.withdraw(applicationId, reason)
  }
}
