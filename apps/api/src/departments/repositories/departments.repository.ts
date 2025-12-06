import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { Department, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { DepartmentDto, DepartmentWithCountDto } from "../dtos/department.dto"

type DepartmentWithCount = Department & {
  _count?: { jobPostings: number }
}

@Injectable()
export class DepartmentsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(department: Department): DepartmentDto {
    return plainToInstance(DepartmentDto, department, { excludeExtraneousValues: true })
  }

  private toWithCountDto(department: DepartmentWithCount): DepartmentWithCountDto {
    return plainToInstance(
      DepartmentWithCountDto,
      {
        ...department,
        jobPostingCount: department._count?.jobPostings,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(departmentId: string, organizationId: string): Promise<DepartmentDto | null> {
    const department = await this.prisma.department.findFirst({
      where: { id: departmentId, organizationId, deletedAt: null },
    })

    return department ? this.toDto(department) : null
  }

  async findByName(organizationId: string, name: string): Promise<DepartmentDto | null> {
    const department = await this.prisma.department.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })

    return department ? this.toDto(department) : null
  }

  async findAll(organizationId: string): Promise<DepartmentWithCountDto[]> {
    const departments = await this.prisma.department.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        _count: {
          select: { jobPostings: true },
        },
      },
      orderBy: { name: "asc" },
    })

    return departments.map((d) => this.toWithCountDto(d))
  }

  async create(data: {
    organizationId: string
    name: string
    description?: string
  }): Promise<DepartmentDto> {
    const department = await this.prisma.department.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organizationId: data.organizationId,
        name: data.name,
        description: data.description,
      },
    })

    return this.toDto(department)
  }

  async createMany(organizationId: string, names: string[]): Promise<{ count: number }> {
    const result = await this.prisma.department.createMany({
      data: names.map((name) => ({
        id: randomBytes(12).toString("hex"),
        organizationId,
        name,
      })),
      skipDuplicates: true,
    })

    return { count: result.count }
  }

  async update(
    departmentId: string,
    organizationId: string,
    data: Prisma.DepartmentUpdateInput
  ): Promise<DepartmentDto | null> {
    const result = await this.prisma.department.updateMany({
      where: { id: departmentId, organizationId, deletedAt: null },
      data,
    })

    if (result.count === 0) {
      return null
    }

    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
    })

    return department ? this.toDto(department) : null
  }

  async softDelete(departmentId: string, organizationId: string): Promise<boolean> {
    const result = await this.prisma.department.updateMany({
      where: { id: departmentId, organizationId, deletedAt: null },
      data: { deletedAt: new Date() },
    })

    return result.count > 0
  }

  async getOrganizationId(departmentId: string): Promise<string | null> {
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
      select: { organizationId: true },
    })

    return department?.organizationId || null
  }
}
