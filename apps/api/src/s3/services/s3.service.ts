import { randomBytes } from "crypto"

import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import sharp from "sharp"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { Configuration } from "../../config/configuration"

export interface UploadResult {
  key: string
  url: string
}

@Injectable()
export class S3Service {
  private s3Client: S3Client | null = null
  private bucket: string = ""
  private publicUrl: string = ""

  constructor(
    @Inject(getLoggerToken(S3Service.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService<Configuration>
  ) {
    const s3Config = this.configService.get("s3", { infer: true })

    if (s3Config) {
      this.s3Client = new S3Client({
        region: s3Config.region,
        credentials: {
          accessKeyId: s3Config.accessKeyId,
          secretAccessKey: s3Config.secretAccessKey,
        },
        // Support for MinIO and other S3-compatible services
        ...(s3Config.endpoint && {
          endpoint: s3Config.endpoint,
          forcePathStyle: true,
        }),
      })
      this.bucket = s3Config.bucket
      this.publicUrl = s3Config.publicUrl
    }
  }

  async uploadFile(
    buffer: Buffer,
    folder: string,
    originalName: string,
    mimeType: string
  ): Promise<UploadResult> {
    if (!this.s3Client) {
      throw new InternalServerErrorException("S3 is not configured")
    }

    // Convert image to PNG for lossless quality
    let finalBuffer = buffer
    let finalMimeType = mimeType
    let extension = originalName.split(".").pop()?.toLowerCase() || "png"

    if (mimeType.startsWith("image/")) {
      try {
        finalBuffer = await sharp(buffer).png().toBuffer()
        finalMimeType = "image/png"
        extension = "png"
      } catch {
        // If Sharp fails, upload original
      }
    }

    const uniqueId = randomBytes(16).toString("hex")
    const key = `${folder}/${uniqueId}.${extension}`

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: finalBuffer,
        ContentType: finalMimeType,
        CacheControl: "max-age=31536000",
      })
    )

    this.logger.log("File uploaded to S3", { key, folder })
    return {
      key,
      url: `${this.publicUrl}/${key}`,
    }
  }

  async deleteFile(key: string): Promise<void> {
    if (!this.s3Client) {
      throw new InternalServerErrorException("S3 is not configured")
    }

    try {
      await this.s3Client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      )
    } catch {
      return
    }

    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    )
    this.logger.log("File deleted from S3", { key })
  }

  extractKeyFromUrl(url: string): string | null {
    if (!url || !this.publicUrl) return null

    if (url.startsWith(this.publicUrl)) {
      return url.replace(`${this.publicUrl}/`, "")
    }

    return null
  }
}
