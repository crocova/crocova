import { Controller, Get, Param } from "@nestjs/common"
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { PublicJobPostingDto } from "../dtos/job-posting.dto"
import { JobPostingsService } from "../services/job-postings.service"

@ApiTags("public")
@Controller("public/job-postings")
export class PublicJobPostingsController {
  constructor(private readonly jobPostingsService: JobPostingsService) {}

  @Get(":jobPostingId")
  @ApiOperation({ summary: "Get public job posting details (published only)" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({ status: 200, description: "Job posting details", type: PublicJobPostingDto })
  @ApiResponse({ status: 404, description: "Job posting not found or not published" })
  async findOne(@Param("jobPostingId") jobPostingId: string): Promise<PublicJobPostingDto> {
    return this.jobPostingsService.findPublicById(jobPostingId)
  }
}
