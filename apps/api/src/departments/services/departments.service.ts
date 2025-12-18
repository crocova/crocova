import { BadRequestException, Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { CreateDepartmentDto } from "../dtos/create-department.dto"
import { DepartmentDto, DepartmentWithCountDto } from "../dtos/department.dto"
import { DepartmentsRepository } from "../repositories/departments.repository"

@Injectable()
export class DepartmentsService {
  constructor(
    @Inject(getLoggerToken(DepartmentsService.name))
    private readonly logger: CrocovaLogger,
    private readonly departmentsRepository: DepartmentsRepository
  ) {}

  async create(organizationId: string, data: CreateDepartmentDto): Promise<DepartmentDto> {
    const existing = await this.departmentsRepository.findByName(organizationId, data.name)

    if (existing) {
      throw new BadRequestException("A department with this name already exists")
    }

    const department = await this.departmentsRepository.create({
      organizationId,
      name: data.name,
      description: data.description,
    })
    this.logger.log("Department created", { organizationId, name: data.name })
    return department
  }

  async findAll(organizationId: string): Promise<DepartmentWithCountDto[]> {
    return this.departmentsRepository.findAll(organizationId)
  }
}
