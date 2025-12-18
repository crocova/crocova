import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ApplicantsRepository } from "../repositories/applicants.repository"

@Injectable()
export class ApplicantsService {
  constructor(
    @Inject(getLoggerToken(ApplicantsService.name))
    private readonly logger: CrocovaLogger,
    private readonly applicantsRepository: ApplicantsRepository
  ) {}
}
