import { createCipheriv, createDecipheriv, randomBytes } from "crypto"

import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

const ALGORITHM = "aes-256-gcm"
const IV_LENGTH = 16
const AUTH_TAG_LENGTH = 16

@Injectable()
export class EncryptionService {
  private readonly key: Buffer | null

  constructor(
    @Inject(getLoggerToken(EncryptionService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService
  ) {
    const encryptionKey = this.configService.get<string>("ENCRYPTION_KEY")
    this.key = encryptionKey ? Buffer.from(encryptionKey, "hex") : null

    if (!this.key) {
      this.logger.warn("Encryption key not configured - encryption disabled")
    }
  }

  /**
   * Encrypt plaintext using AES-256-GCM
   * Returns base64 encoded string: IV (16 bytes) + ciphertext + authTag (16 bytes)
   */
  encrypt(plaintext: string): string {
    if (!this.key) {
      // In development without encryption key, return plaintext
      return plaintext
    }

    const iv = randomBytes(IV_LENGTH)
    const cipher = createCipheriv(ALGORITHM, this.key, iv)

    const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])
    const authTag = cipher.getAuthTag()

    // Combine: IV + ciphertext + authTag
    const combined = Buffer.concat([iv, encrypted, authTag])
    return combined.toString("base64")
  }

  /**
   * Decrypt ciphertext using AES-256-GCM
   * Expects base64 encoded string: IV (16 bytes) + ciphertext + authTag (16 bytes)
   * Falls back to returning input if decryption fails (for unencrypted legacy data)
   */
  decrypt(ciphertext: string): string {
    if (!this.key) {
      // In development without encryption key, return as-is
      return ciphertext
    }

    try {
      const combined = Buffer.from(ciphertext, "base64")

      // Check if this looks like encrypted data (minimum length check)
      if (combined.length < IV_LENGTH + AUTH_TAG_LENGTH + 1) {
        // Too short to be encrypted, return as-is (legacy unencrypted data)
        return ciphertext
      }

      const iv = combined.subarray(0, IV_LENGTH)
      const authTag = combined.subarray(combined.length - AUTH_TAG_LENGTH)
      const encrypted = combined.subarray(IV_LENGTH, combined.length - AUTH_TAG_LENGTH)

      const decipher = createDecipheriv(ALGORITHM, this.key, iv)
      decipher.setAuthTag(authTag)

      const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()])
      return decrypted.toString("utf8")
    } catch {
      // Decryption failed - likely unencrypted legacy data
      // Return the original value for backward compatibility
      return ciphertext
    }
  }

  /**
   * Encrypt a value only if it's not null/undefined
   */
  encryptOptional(value: string | null | undefined): string | null {
    if (value === null || value === undefined) {
      return null
    }
    return this.encrypt(value)
  }

  /**
   * Decrypt a value only if it's not null/undefined
   */
  decryptOptional(value: string | null | undefined): string | null {
    if (value === null || value === undefined) {
      return null
    }
    return this.decrypt(value)
  }
}
