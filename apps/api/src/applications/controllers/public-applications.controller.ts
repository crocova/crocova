import { Body, Controller, Post } from "@nestjs/common"
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"

import { ApplicationDto } from "../dtos/application.dto"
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
}
