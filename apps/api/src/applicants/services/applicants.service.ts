import { Injectable } from "@nestjs/common"

import { ApplicantsRepository } from "../repositories/applicants.repository"

@Injectable()
export class ApplicantsService {
  constructor(private readonly applicantsRepository: ApplicantsRepository) {}
}
