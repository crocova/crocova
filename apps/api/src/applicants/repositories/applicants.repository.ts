import { Injectable } from "@nestjs/common"
import { Applicant } from "@prisma/client"
import { InputJsonValue } from "@prisma/client/runtime/library"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { ApplicantDto } from "../dtos/applicant.dto"

@Injectable()
export class ApplicantsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(applicant: Applicant): ApplicantDto {
    return plainToInstance(
      ApplicantDto,
      {
        ...applicant,
        profileData: applicant.profileData as Record<string, unknown>,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findByEmail(email: string): Promise<ApplicantDto | null> {
    const applicant = await this.prisma.applicant.findUnique({
      where: { email, deletedAt: null },
    })

    return applicant ? this.toDto(applicant) : null
  }

  async create(data: {
    firstName: string
    lastName: string
    email: string
    phone?: string
    profileData?: Record<string, unknown>
    resumeUrl?: string
    resumeFileName?: string
    source?: string
    sourceDetail?: string
    gdprConsent?: boolean
    marketingConsent?: boolean
  }): Promise<ApplicantDto> {
    const applicant = await this.prisma.applicant.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        profileData: (data.profileData || {}) as InputJsonValue,
        resumeUrl: data.resumeUrl,
        resumeFileName: data.resumeFileName,
        source: data.source,
        sourceDetail: data.sourceDetail,
        gdprConsent: data.gdprConsent || false,
        gdprConsentAt: data.gdprConsent ? new Date() : null,
        marketingConsent: data.marketingConsent || false,
      },
    })

    return this.toDto(applicant)
  }

  async findOrCreate(data: {
    firstName: string
    lastName: string
    email: string
    phone?: string
    profileData?: Record<string, unknown>
    resumeUrl?: string
    resumeFileName?: string
    source?: string
    sourceDetail?: string
    gdprConsent?: boolean
    marketingConsent?: boolean
  }): Promise<{ applicant: ApplicantDto; isNew: boolean }> {
    const existing = await this.findByEmail(data.email)

    if (existing) {
      return { applicant: existing, isNew: false }
    }

    const applicant = await this.create(data)
    return { applicant, isNew: true }
  }
}
