import { Global, Module } from "@nestjs/common"

import { CrocovaLoggerModule } from "@crocova/logger"

import { LlmService } from "./llm.service"

/**
 * LLM Module
 *
 * Global module providing LLM capabilities via LangChain.
 * Import once in AppModule - available everywhere.
 */
@Global()
@Module({
  imports: [CrocovaLoggerModule],
  providers: [LlmService],
  exports: [LlmService],
})
export class LlmModule {}
