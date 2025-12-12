import { BadRequestException, Injectable } from "@nestjs/common"

import { CreateDepartmentDto } from "../dtos/create-department.dto"
import { DepartmentDto, DepartmentWithCountDto } from "../dtos/department.dto"
import { DepartmentsRepository } from "../repositories/departments.repository"

export const DEFAULT_DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "Sales",
  "Marketing",
  "Customer Success",
  "Human Resources",
  "Finance",
  "Operations",
  "Legal",
]

@Injectable()
export class DepartmentsService {
  constructor(private readonly departmentsRepository: DepartmentsRepository) {}

  async create(organizationId: string, data: CreateDepartmentDto): Promise<DepartmentDto> {
    const existing = await this.departmentsRepository.findByName(organizationId, data.name)

    if (existing) {
      throw new BadRequestException("A department with this name already exists")
    }

    return this.departmentsRepository.create({
      organizationId,
      name: data.name,
      description: data.description,
    })
  }

  async seedDefaults(organizationId: string): Promise<{ count: number }> {
    return this.departmentsRepository.createMany(organizationId, DEFAULT_DEPARTMENTS)
  }

  async findAll(organizationId: string): Promise<DepartmentWithCountDto[]> {
    return this.departmentsRepository.findAll(organizationId)
  }
}
