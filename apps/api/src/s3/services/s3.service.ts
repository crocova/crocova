import { randomBytes } from "crypto"

import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { Injectable, InternalServerErrorException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import sharp from "sharp"

import { Configuration } from "../../config/configuration"

export interface UploadResult {
  key: string
  url: string
}

export interface ImageUploadOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
}

@Injectable()
export class S3Service {
  private s3Client: S3Client | null = null
  private bucket: string = ""
  private publicUrl: string = ""

  constructor(private readonly configService: ConfigService<Configuration>) {
    const s3Config = this.configService.get("s3", { infer: true })

    if (s3Config) {
      this.s3Client = new S3Client({
        region: s3Config.region,
        credentials: {
          accessKeyId: s3Config.accessKeyId,
          secretAccessKey: s3Config.secretAccessKey,
        },
      })
      this.bucket = s3Config.bucket
      this.publicUrl = s3Config.publicUrl
    }
  }

  isConfigured(): boolean {
    return this.s3Client !== null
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

    return {
      key,
      url: `${this.publicUrl}/${key}`,
    }
  }

  async uploadImage(
    buffer: Buffer,
    folder: string,
    originalName: string,
    options: ImageUploadOptions = {}
  ): Promise<UploadResult> {
    if (!this.s3Client) {
      throw new InternalServerErrorException("S3 is not configured")
    }

    const { maxWidth = 400, maxHeight = 400, quality = 85 } = options

    let processedBuffer = buffer
    let outputMimeType = "image/jpeg"
    let outputExtension = "jpg"

    try {
      const image = sharp(buffer)
      const metadata = await image.metadata()

      if (
        (metadata.width && metadata.width > maxWidth) ||
        (metadata.height && metadata.height > maxHeight)
      ) {
        processedBuffer = await image
          .resize(maxWidth, maxHeight, { fit: "inside", withoutEnlargement: true })
          .jpeg({ quality, progressive: true })
          .toBuffer()
      } else {
        processedBuffer = await image.jpeg({ quality, progressive: true }).toBuffer()
      }
    } catch {
      outputMimeType = `image/${originalName.split(".").pop()?.toLowerCase() || "jpeg"}`
      outputExtension = originalName.split(".").pop()?.toLowerCase() || "jpg"
    }

    const uniqueId = randomBytes(16).toString("hex")
    const key = `${folder}/${uniqueId}.${outputExtension}`

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: processedBuffer,
        ContentType: outputMimeType,
        CacheControl: "max-age=31536000",
      })
    )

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
  }

  extractKeyFromUrl(url: string): string | null {
    if (!url || !this.publicUrl) return null

    if (url.startsWith(this.publicUrl)) {
      return url.replace(`${this.publicUrl}/`, "")
    }

    return null
  }
}
