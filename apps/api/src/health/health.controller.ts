import { Controller, Get } from "@nestjs/common"

import { HealthService } from "./health.service"

@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  async checkHealth() {
    return this.healthService.check()
  }

  @Get("live")
  async checkLiveness() {
    return this.healthService.checkLiveness()
  }

  @Get("ready")
  async checkReadiness() {
    return this.healthService.checkReadiness()
  }

  @Get("detailed")
  async checkDetailedHealth() {
    return this.healthService.checkDetailed()
  }
}
