import { Inject, Injectable } from "@nestjs/common"
import { ApplicationEventAction } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ApplicationEventDto } from "../dtos/application-event.dto"
import { ApplicationEventsRepository } from "../repositories/application-events.repository"

@Injectable()
export class ApplicationEventsService {
  constructor(
    @Inject(getLoggerToken(ApplicationEventsService.name))
    private readonly logger: CrocovaLogger,
    private readonly eventsRepository: ApplicationEventsRepository
  ) {}

  async logCreated(
    applicationId: string,
    metadata?: { applicantEmail: string; jobPostingTitle: string }
  ): Promise<ApplicationEventDto> {
    this.logger.log("Application created", {
      applicationId,
      applicantEmail: metadata?.applicantEmail,
    })
    return this.eventsRepository.create({
      action: ApplicationEventAction.APPLICATION_CREATED,
      applicationId,
      metadata,
    })
  }
}
