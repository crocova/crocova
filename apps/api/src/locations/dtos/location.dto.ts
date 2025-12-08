import { ApiProperty } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class CountryDto {
  @ApiProperty({ description: "Country ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Country name" })
  @Expose()
  name: string

  @ApiProperty({ description: "ISO3 code" })
  @Expose()
  iso3: string

  @ApiProperty({ description: "ISO2 code" })
  @Expose()
  iso2: string
}

export class CityDto {
  @ApiProperty({ description: "City ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "City name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Country ID" })
  @Expose()
  countryId: string
}
