import { randomBytes } from "crypto"
import { Readable } from "stream"

import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

import { Configuration } from "../../config/configuration"

export interface UploadUrlRequest {
  fileName: string
  contentType: string
  fileSize: number
  jobPostingId: string
}

export interface UploadUrlResponse {
  uploadUrl: string
  key: string
  expiresIn: number
}

export interface DownloadUrlResponse {
  downloadUrl: string
  fileName: string
  expiresIn: number
}

export interface StreamFileResponse {
  stream: Readable
  contentType: string
  contentLength: number
  fileName: string
}

@Injectable()
export class DocumentsService {
  private s3Client: S3Client | null = null
  private bucket: string = ""
  private presignedUrlExpiration: number = 3600

  constructor(private readonly configService: ConfigService<Configuration>) {
    const config = this.configService.get("privateS3", { infer: true })

    if (config) {
      this.s3Client = new S3Client({
        region: config.region,
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
        ...(config.endpoint && {
          endpoint: config.endpoint,
          forcePathStyle: true, // Required for MinIO/localstack
        }),
      })
      this.bucket = config.bucket
      this.presignedUrlExpiration = config.presignedUrlExpiration
    }
  }

  isConfigured(): boolean {
    return this.s3Client !== null
  }

  async generateUploadUrl(request: UploadUrlRequest): Promise<UploadUrlResponse> {
    if (!this.s3Client) {
      throw new InternalServerErrorException("Private S3 is not configured")
    }

    // Generate unique key: resumes/{jobPostingId}/{uniqueId}/{sanitizedFileName}
    const uniqueId = randomBytes(16).toString("hex")
    const sanitizedFileName = request.fileName.replace(/[^a-zA-Z0-9.-]/g, "_")
    const key = `resumes/${request.jobPostingId}/${uniqueId}/${sanitizedFileName}`

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: request.contentType,
      ContentLength: request.fileSize,
    })

    const uploadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: this.presignedUrlExpiration,
    })

    return {
      uploadUrl,
      key,
      expiresIn: this.presignedUrlExpiration,
    }
  }

  async generateDownloadUrl(key: string, fileName?: string): Promise<DownloadUrlResponse> {
    if (!this.s3Client) {
      throw new InternalServerErrorException("Private S3 is not configured")
    }

    // Verify file exists
    try {
      await this.s3Client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      )
    } catch {
      throw new BadRequestException("File not found")
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ResponseContentDisposition: fileName
        ? `attachment; filename="${fileName.replace(/["\\]/g, "_")}"`
        : undefined,
    })

    const downloadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: this.presignedUrlExpiration,
    })

    return {
      downloadUrl,
      fileName: fileName || key.split("/").pop() || "document",
      expiresIn: this.presignedUrlExpiration,
    }
  }

  async verifyFileExists(key: string): Promise<boolean> {
    if (!this.s3Client) {
      return false
    }

    try {
      await this.s3Client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      )
      return true
    } catch {
      return false
    }
  }

  extractKeyFromStoredValue(storedValue: string): string {
    // For private bucket, we store only the key, not a URL
    return storedValue
  }

  /**
   * Stream a file directly from S3 without presigned URLs.
   * This allows the API to proxy file downloads with full auth control.
   */
  async streamFile(key: string, fileName?: string): Promise<StreamFileResponse> {
    if (!this.s3Client) {
      throw new InternalServerErrorException("Private S3 is not configured")
    }

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })

      const response = await this.s3Client.send(command)

      if (!response.Body) {
        throw new NotFoundException("File not found")
      }

      // Convert the S3 body to a Node.js Readable stream
      const stream = response.Body as Readable

      return {
        stream,
        contentType: response.ContentType || "application/octet-stream",
        contentLength: response.ContentLength || 0,
        fileName: fileName || key.split("/").pop() || "document",
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      // S3 NoSuchKey error
      if ((error as { name?: string }).name === "NoSuchKey") {
        throw new NotFoundException("File not found")
      }
      throw new InternalServerErrorException("Failed to retrieve file")
    }
  }
}
