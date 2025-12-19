import { Expose } from "class-transformer"

export class TimeSeriesDataPointDto {
  @Expose()
  date: string

  @Expose()
  value: number
}

export class ApplicationTimeSeriesDto {
  @Expose()
  applicationsOverTime: TimeSeriesDataPointDto[]

  @Expose()
  avgScoreOverTime: TimeSeriesDataPointDto[]
}
