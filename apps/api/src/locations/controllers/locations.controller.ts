import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { CityDto, CountryDto } from "../dtos/location.dto"
import { LocationsService } from "../services/locations.service"

@ApiTags("locations")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("locations")
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get("countries")
  @ApiOperation({ summary: "Get all countries" })
  @ApiResponse({ status: 200, description: "List of countries", type: [CountryDto] })
  async getCountries(): Promise<CountryDto[]> {
    return this.locationsService.getCountries()
  }

  @Get("countries/:countryId/cities")
  @ApiOperation({ summary: "Get cities by country" })
  @ApiParam({ name: "countryId", description: "Country ID" })
  @ApiResponse({ status: 200, description: "List of cities", type: [CityDto] })
  async getCitiesByCountry(
    @Param("countryId", ParseIntPipe) countryId: number
  ): Promise<CityDto[]> {
    return this.locationsService.getCitiesByCountry(countryId)
  }

  @Get("cities/search")
  @ApiOperation({ summary: "Search cities" })
  @ApiQuery({ name: "q", description: "Search query" })
  @ApiQuery({ name: "countryId", description: "Optional country ID filter", required: false })
  @ApiResponse({ status: 200, description: "List of matching cities", type: [CityDto] })
  async searchCities(
    @Query("q") query: string,
    @Query("countryId") countryId?: string
  ): Promise<CityDto[]> {
    return this.locationsService.searchCities(
      query,
      countryId ? parseInt(countryId, 10) : undefined
    )
  }
}
