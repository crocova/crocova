import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsOptional, IsString } from "class-validator"

import { PaginationQueryDto } from "../../common/dtos/pagination.dto"

export class JobQuestionGroupQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Search by group name or description" })
  @IsOptional()
  @IsString()
  search?: string
}
