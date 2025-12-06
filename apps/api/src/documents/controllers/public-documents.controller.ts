import { Body, Controller, Post } from "@nestjs/common"
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"

import { RequestUploadUrlDto } from "../dtos/upload-request.dto"
import { UploadUrlResponseDto } from "../dtos/upload-response.dto"
import { DocumentsService } from "../services/documents.service"

@ApiTags("public-documents")
@Controller("public/documents")
export class PublicDocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post("upload-url")
  @ApiOperation({ summary: "Get presigned URL for document upload (resume/CV)" })
  @ApiResponse({
    status: 201,
    description: "Upload URL generated successfully",
    type: UploadUrlResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invalid file type or size" })
  @ApiResponse({ status: 500, description: "S3 not configured" })
  async getUploadUrl(@Body() dto: RequestUploadUrlDto): Promise<UploadUrlResponseDto> {
    return this.documentsService.generateUploadUrl({
      fileName: dto.fileName,
      contentType: dto.contentType,
      fileSize: dto.fileSize,
      jobPostingId: dto.jobPostingId,
    })
  }
}
