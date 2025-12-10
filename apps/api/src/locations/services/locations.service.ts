import { Injectable } from "@nestjs/common"

import { CityDto, CountryDto } from "../dtos/location.dto"
import { LocationsRepository } from "../repositories/locations.repository"

@Injectable()
export class LocationsService {
  constructor(private readonly locationsRepository: LocationsRepository) {}

  async getCountries(): Promise<CountryDto[]> {
    return this.locationsRepository.findAllCountries()
  }

  async getCitiesByCountry(countryId: string): Promise<CityDto[]> {
    return this.locationsRepository.findCitiesByCountry(countryId)
  }

  async searchCities(query: string, countryId?: string): Promise<CityDto[]> {
    return this.locationsRepository.searchCities(query, countryId)
  }
}
