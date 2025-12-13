import { Injectable } from "@nestjs/common"
import { ApplicationEventAction } from "@prisma/client"

import { ApplicationEventDto } from "../dtos/application-event.dto"
import { ApplicationEventsRepository } from "../repositories/application-events.repository"

@Injectable()
export class ApplicationEventsService {
  constructor(private readonly eventsRepository: ApplicationEventsRepository) {}

  async logCreated(
    applicationId: string,
    metadata?: { applicantEmail: string; jobPostingTitle: string }
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.APPLICATION_CREATED,
      applicationId,
      metadata,
    })
  }
}
