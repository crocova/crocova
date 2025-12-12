import { forwardRef, Module } from "@nestjs/common"

import { ApplicationsModule } from "../applications/applications.module"
import { OrganizationsModule } from "../organizations/organizations.module"
import { PublicDocumentsController } from "./controllers/public-documents.controller"
import { DocumentsService } from "./services/documents.service"

@Module({
  imports: [forwardRef(() => ApplicationsModule), OrganizationsModule],
  controllers: [PublicDocumentsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
