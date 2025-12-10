import { Injectable } from "@nestjs/common"
import { Applicant, Prisma } from "@prisma/client"
import { InputJsonValue } from "@prisma/client/runtime/library"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import {
  ApplicantDto,
  ApplicantSummaryDto,
  ApplicantWithApplicationCountDto,
} from "../dtos/applicant.dto"

type ApplicantWithCount = Applicant & {
  _count?: { applications: number }
}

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

  private toSummaryDto(applicant: Applicant): ApplicantSummaryDto {
    return plainToInstance(
      ApplicantSummaryDto,
      {
        id: applicant.id,
        firstName: applicant.firstName,
        lastName: applicant.lastName,
        email: applicant.email,
        phone: applicant.phone,
        resumeUrl: applicant.resumeUrl,
        createdAt: applicant.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithCountDto(applicant: ApplicantWithCount): ApplicantWithApplicationCountDto {
    return plainToInstance(
      ApplicantWithApplicationCountDto,
      {
        id: applicant.id,
        firstName: applicant.firstName,
        lastName: applicant.lastName,
        email: applicant.email,
        phone: applicant.phone,
        resumeUrl: applicant.resumeUrl,
        createdAt: applicant.createdAt,
        applicationCount: applicant._count?.applications ?? 0,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(applicantId: string): Promise<ApplicantDto | null> {
    const applicant = await this.prisma.applicant.findUnique({
      where: { id: applicantId, deletedAt: null },
    })

    return applicant ? this.toDto(applicant) : null
  }

  async findByEmail(email: string): Promise<ApplicantDto | null> {
    const applicant = await this.prisma.applicant.findUnique({
      where: { email, deletedAt: null },
    })

    return applicant ? this.toDto(applicant) : null
  }

  async findAll(options?: {
    search?: string
    limit?: number
    offset?: number
  }): Promise<{ data: ApplicantWithApplicationCountDto[]; total: number }> {
    const where: Prisma.ApplicantWhereInput = {
      deletedAt: null,
      ...(options?.search && {
        OR: [
          { firstName: { contains: options.search, mode: "insensitive" } },
          { lastName: { contains: options.search, mode: "insensitive" } },
          { email: { contains: options.search, mode: "insensitive" } },
        ],
      }),
    }

    const [applicants, total] = await Promise.all([
      this.prisma.applicant.findMany({
        where,
        include: {
          _count: { select: { applications: true } },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.applicant.count({ where }),
    ])

    return {
      data: applicants.map((a) => this.toWithCountDto(a)),
      total,
    }
  }

  async findByOrganization(
    organizationId: string,
    options?: {
      search?: string
      limit?: number
      offset?: number
    }
  ): Promise<{ data: ApplicantWithApplicationCountDto[]; total: number }> {
    const where: Prisma.ApplicantWhereInput = {
      deletedAt: null,
      applications: {
        some: {
          organizationId,
          deletedAt: null,
        },
      },
      ...(options?.search && {
        OR: [
          { firstName: { contains: options.search, mode: "insensitive" } },
          { lastName: { contains: options.search, mode: "insensitive" } },
          { email: { contains: options.search, mode: "insensitive" } },
        ],
      }),
    }

    const [applicants, total] = await Promise.all([
      this.prisma.applicant.findMany({
        where,
        include: {
          _count: {
            select: {
              applications: {
                where: { organizationId, deletedAt: null },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.applicant.count({ where }),
    ])

    return {
      data: applicants.map((a) => this.toWithCountDto(a)),
      total,
    }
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

  async update(
    applicantId: string,
    data: {
      firstName?: string
      lastName?: string
      email?: string
      phone?: string | null
      profileData?: Record<string, unknown>
      resumeUrl?: string | null
      resumeFileName?: string | null
      source?: string | null
      sourceDetail?: string | null
      gdprConsent?: boolean
      marketingConsent?: boolean
    }
  ): Promise<ApplicantDto> {
    const updateData: Prisma.ApplicantUpdateInput = {
      ...data,
      profileData: data.profileData as Prisma.InputJsonValue,
    }

    // Update gdprConsentAt if gdprConsent is being set to true
    if (data.gdprConsent === true) {
      const existing = await this.prisma.applicant.findUnique({
        where: { id: applicantId },
        select: { gdprConsent: true },
      })
      if (!existing?.gdprConsent) {
        updateData.gdprConsentAt = new Date()
      }
    }

    const applicant = await this.prisma.applicant.update({
      where: { id: applicantId },
      data: updateData,
    })

    return this.toDto(applicant)
  }

  async softDelete(applicantId: string): Promise<void> {
    await this.prisma.applicant.update({
      where: { id: applicantId },
      data: { deletedAt: new Date() },
    })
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

  /**
   * Check if an applicant has at least one application in the specified organization.
   * Used to validate organization access to global applicant data.
   */
  async hasApplicationInOrganization(
    applicantId: string,
    organizationId: string
  ): Promise<boolean> {
    const count = await this.prisma.application.count({
      where: {
        applicantId,
        organizationId,
        deletedAt: null,
      },
    })

    return count > 0
  }
}
