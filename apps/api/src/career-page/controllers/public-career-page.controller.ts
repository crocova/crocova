import { Controller, Get, Param } from "@nestjs/common"
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { PublicCareerPageDto, PublicJobPostingSummaryDto } from "../dtos/career-page.dto"
import { CareerPageService } from "../services/career-page.service"

@ApiTags("public")
@Controller("public/careers")
export class PublicCareerPageController {
  constructor(private readonly careerPageService: CareerPageService) {}

  @Get(":orgSlug")
  @ApiOperation({ summary: "Get public career page by organization slug" })
  @ApiParam({ name: "orgSlug", description: "Organization slug" })
  @ApiResponse({ status: 200, description: "Public career page", type: PublicCareerPageDto })
  @ApiResponse({ status: 404, description: "Career page not found or not published" })
  async findPublicCareerPage(@Param("orgSlug") orgSlug: string): Promise<PublicCareerPageDto> {
    return this.careerPageService.findPublicByOrgSlug(orgSlug)
  }

  @Get(":orgSlug/jobs")
  @ApiOperation({ summary: "Get published jobs for career page" })
  @ApiParam({ name: "orgSlug", description: "Organization slug" })
  @ApiResponse({
    status: 200,
    description: "List of published jobs",
    type: [PublicJobPostingSummaryDto],
  })
  async findPublishedJobs(
    @Param("orgSlug") orgSlug: string
  ): Promise<PublicJobPostingSummaryDto[]> {
    return this.careerPageService.findPublishedJobs(orgSlug)
  }
}
