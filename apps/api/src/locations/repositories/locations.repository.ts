import { Injectable } from "@nestjs/common"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { CityDto, CountryDto } from "../dtos/location.dto"

@Injectable()
export class LocationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllCountries(): Promise<CountryDto[]> {
    const countries = await this.prisma.country.findMany({
      orderBy: { name: "asc" },
    })

    return countries.map((country) =>
      plainToInstance(CountryDto, country, { excludeExtraneousValues: true })
    )
  }

  async findCitiesByCountry(countryId: string): Promise<CityDto[]> {
    const cities = await this.prisma.city.findMany({
      where: { countryId },
      orderBy: { name: "asc" },
    })

    return cities.map((city) => plainToInstance(CityDto, city, { excludeExtraneousValues: true }))
  }

  async searchCities(query: string, countryId?: string, limit = 50): Promise<CityDto[]> {
    const cities = await this.prisma.city.findMany({
      where: {
        name: { contains: query, mode: "insensitive" },
        ...(countryId && { countryId }),
      },
      orderBy: { name: "asc" },
      take: limit,
    })

    return cities.map((city) => plainToInstance(CityDto, city, { excludeExtraneousValues: true }))
  }
}
