import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"

import { CreateDepartmentDto } from "../dtos/create-department.dto"
import { DepartmentDto, DepartmentWithCountDto } from "../dtos/department.dto"
import { UpdateDepartmentDto } from "../dtos/update-department.dto"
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

  async findById(departmentId: string, organizationId: string): Promise<DepartmentDto> {
    const department = await this.departmentsRepository.findById(departmentId, organizationId)

    if (!department) {
      throw new NotFoundException("Department not found")
    }

    return department
  }

  async update(
    departmentId: string,
    organizationId: string,
    data: UpdateDepartmentDto
  ): Promise<DepartmentDto> {
    const department = await this.departmentsRepository.findById(departmentId, organizationId)

    if (!department) {
      throw new NotFoundException("Department not found")
    }

    if (data.name && data.name !== department.name) {
      const existing = await this.departmentsRepository.findByName(organizationId, data.name)

      if (existing) {
        throw new BadRequestException("A department with this name already exists")
      }
    }

    const updated = await this.departmentsRepository.update(departmentId, organizationId, {
      name: data.name,
      description: data.description,
    })

    if (!updated) {
      throw new NotFoundException("Department not found")
    }

    return updated
  }

  async delete(departmentId: string, organizationId: string): Promise<{ success: boolean }> {
    const deleted = await this.departmentsRepository.softDelete(departmentId, organizationId)

    if (!deleted) {
      throw new NotFoundException("Department not found")
    }

    return { success: true }
  }

  async getDepartmentOrganizationId(departmentId: string): Promise<string> {
    const organizationId = await this.departmentsRepository.getOrganizationId(departmentId)

    if (!organizationId) {
      throw new NotFoundException("Department not found")
    }

    return organizationId
  }
}
