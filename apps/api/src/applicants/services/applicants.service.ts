import { ConflictException, Injectable, NotFoundException } from "@nestjs/common"

import { ApplicantDto, ApplicantWithApplicationCountDto } from "../dtos/applicant.dto"
import { CreateApplicantDto } from "../dtos/create-applicant.dto"
import { UpdateApplicantDto } from "../dtos/update-applicant.dto"
import { ApplicantsRepository } from "../repositories/applicants.repository"

@Injectable()
export class ApplicantsService {
  constructor(private applicantsRepository: ApplicantsRepository) {}

  async create(data: CreateApplicantDto): Promise<ApplicantDto> {
    // Check if applicant with email already exists
    const existing = await this.applicantsRepository.findByEmail(data.email)
    if (existing) {
      throw new ConflictException("An applicant with this email already exists")
    }

    return this.applicantsRepository.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      profileData: data.profileData,
      resumeUrl: data.resumeUrl,
      resumeFileName: data.resumeFileName,
      source: data.source,
      sourceDetail: data.sourceDetail,
      gdprConsent: data.gdprConsent,
      marketingConsent: data.marketingConsent,
    })
  }

  async findAll(options?: {
    search?: string
    limit?: number
    offset?: number
  }): Promise<{ data: ApplicantWithApplicationCountDto[]; total: number }> {
    return this.applicantsRepository.findAll(options)
  }

  async findByOrganization(
    organizationId: string,
    options?: {
      search?: string
      limit?: number
      offset?: number
    }
  ): Promise<{ data: ApplicantWithApplicationCountDto[]; total: number }> {
    return this.applicantsRepository.findByOrganization(organizationId, options)
  }

  async findById(applicantId: string): Promise<ApplicantDto> {
    const applicant = await this.applicantsRepository.findById(applicantId)

    if (!applicant) {
      throw new NotFoundException("Applicant not found")
    }

    return applicant
  }

  async findByEmail(email: string): Promise<ApplicantDto | null> {
    return this.applicantsRepository.findByEmail(email)
  }

  async update(applicantId: string, data: UpdateApplicantDto): Promise<ApplicantDto> {
    const existing = await this.applicantsRepository.findById(applicantId)

    if (!existing) {
      throw new NotFoundException("Applicant not found")
    }

    // If updating email, check for conflicts
    if (data.email && data.email !== existing.email) {
      const emailExists = await this.applicantsRepository.findByEmail(data.email)
      if (emailExists) {
        throw new ConflictException("An applicant with this email already exists")
      }
    }

    return this.applicantsRepository.update(applicantId, {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      profileData: data.profileData,
      resumeUrl: data.resumeUrl,
      resumeFileName: data.resumeFileName,
      source: data.source,
      sourceDetail: data.sourceDetail,
      gdprConsent: data.gdprConsent,
      marketingConsent: data.marketingConsent,
    })
  }

  async delete(applicantId: string): Promise<{ success: boolean }> {
    const applicant = await this.applicantsRepository.findById(applicantId)

    if (!applicant) {
      throw new NotFoundException("Applicant not found")
    }

    await this.applicantsRepository.softDelete(applicantId)

    return { success: true }
  }

  async findOrCreate(
    data: CreateApplicantDto
  ): Promise<{ applicant: ApplicantDto; isNew: boolean }> {
    return this.applicantsRepository.findOrCreate({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      profileData: data.profileData,
      resumeUrl: data.resumeUrl,
      resumeFileName: data.resumeFileName,
      source: data.source,
      sourceDetail: data.sourceDetail,
      gdprConsent: data.gdprConsent,
      marketingConsent: data.marketingConsent,
    })
  }
}
