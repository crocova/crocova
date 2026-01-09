import { Injectable } from "@nestjs/common"
import { plainToInstance } from "class-transformer"

import { TimezoneDto, TimezoneGroupDto } from "../dto/timezone.dto"
import { TimezonesRepository } from "../repositories/timezones.repository"

@Injectable()
export class TimezonesService {
  constructor(private readonly timezonesRepository: TimezonesRepository) {}

  async findAllGrouped(): Promise<TimezoneGroupDto[]> {
    const timezones = await this.timezonesRepository.findAll()

    // Group by region
    const grouped = new Map<string, TimezoneDto[]>()
    for (const tz of timezones) {
      const dto = plainToInstance(TimezoneDto, tz, { excludeExtraneousValues: true })
      const existing = grouped.get(tz.region) || []
      existing.push(dto)
      grouped.set(tz.region, existing)
    }

    // Convert to array of groups
    const result: TimezoneGroupDto[] = []
    for (const [region, tzList] of grouped) {
      result.push(
        plainToInstance(
          TimezoneGroupDto,
          { region, timezones: tzList },
          { excludeExtraneousValues: true }
        )
      )
    }

    // Sort by region name
    result.sort((a, b) => a.region.localeCompare(b.region))

    return result
  }

  async getUtcTimezoneId(): Promise<string> {
    const utc = await this.timezonesRepository.getUtcTimezone()
    return utc.id
  }
}
