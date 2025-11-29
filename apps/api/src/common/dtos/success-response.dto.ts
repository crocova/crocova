import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class MessageResponseDto {
  @ApiProperty({ example: "Operation completed successfully", description: "Response message" })
  message: string

  constructor(message: string) {
    this.message = message
  }

  static create(message: string): MessageResponseDto {
    return new MessageResponseDto(message)
  }
}

export class SuccessResponseDto {
  @ApiProperty({ example: true, description: "Operation success status" })
  success: boolean

  @ApiPropertyOptional({
    example: "Operation completed successfully",
    description: "Optional message",
  })
  message?: string

  constructor(success: boolean, message?: string) {
    this.success = success
    this.message = message
  }

  static create(success: boolean, message?: string): SuccessResponseDto {
    return new SuccessResponseDto(success, message)
  }
}

export class SuccessWithIdResponseDto extends SuccessResponseDto {
  @ApiProperty({ description: "Resource identifier" })
  id: string

  constructor(success: boolean, id: string, message?: string) {
    super(success, message)
    this.id = id
  }

  static createWithId(id: string, message?: string): SuccessWithIdResponseDto {
    return new SuccessWithIdResponseDto(true, id, message)
  }
}
