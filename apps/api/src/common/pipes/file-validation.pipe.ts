import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common"

export interface FileValidationOptions {
  maxSize: number
  allowedMimeTypes: string[]
}

@Injectable()
export class FileValidationPipe implements PipeTransform {
  constructor(private readonly options: FileValidationOptions) {}

  transform(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("No file provided")
    }

    if (file.size > this.options.maxSize) {
      const maxSizeMB = this.options.maxSize / (1024 * 1024)
      throw new BadRequestException(`File size exceeds maximum allowed size of ${maxSizeMB}MB`)
    }

    if (!this.options.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${this.options.allowedMimeTypes.join(", ")}`
      )
    }

    const extension = file.originalname.split(".").pop()?.toLowerCase()
    const validExtensions: Record<string, string[]> = {
      "image/jpeg": ["jpg", "jpeg"],
      "image/png": ["png"],
      "image/gif": ["gif"],
      "image/webp": ["webp"],
      "image/svg+xml": ["svg"],
    }

    const allowedExtensions = validExtensions[file.mimetype] || []
    if (!extension || !allowedExtensions.includes(extension)) {
      throw new BadRequestException("File extension does not match the file type")
    }

    return file
  }
}
