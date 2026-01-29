import { ChatAnthropic } from "@langchain/anthropic"
import type { Runnable } from "@langchain/core/runnables"
import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import type { ZodSchema } from "zod"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

/**
 * LLM Service
 *
 * Thin wrapper around LangChain's ChatAnthropic for centralized LLM access.
 * Supports extended thinking out of the box.
 */
@Injectable()
export class LlmService {
  private readonly model: ChatAnthropic | null = null

  /** Initialize the LLM service with Anthropic API credentials from configuration */
  constructor(
    @Inject(getLoggerToken(LlmService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService
  ) {
    const apiKey = this.configService.get<string>("ANTHROPIC_API_KEY")

    if (apiKey) {
      this.model = new ChatAnthropic({
        model: "claude-haiku-4-5-20251001",
        anthropicApiKey: apiKey,
        maxTokens: 8192,
      })
      this.logger.log("LLM service initialized with Anthropic provider")
    } else {
      this.logger.warn("ANTHROPIC_API_KEY not configured - LLM service will not work")
    }
  }

  /**
   * Check if LLM is configured and ready
   */
  isConfigured(): boolean {
    return this.model !== null
  }

  /**
   * Get the base model (without extended thinking)
   */
  getModel(): ChatAnthropic {
    if (!this.model) {
      throw new Error("LLM service not configured. Set ANTHROPIC_API_KEY.")
    }
    return this.model
  }

  /**
   * Get model configured with extended thinking
   */
  getThinkingModel(budgetTokens: number = 4000): ChatAnthropic {
    if (!this.model) {
      throw new Error("LLM service not configured. Set ANTHROPIC_API_KEY.")
    }

    return new ChatAnthropic({
      model: this.model.model,
      anthropicApiKey: this.configService.get<string>("ANTHROPIC_API_KEY"),
      maxTokens: this.model.maxTokens,
      thinking: {
        type: "enabled",
        budget_tokens: budgetTokens,
      },
    })
  }

  /**
   * Get model with structured output using Zod schema
   *
   * Uses LangChain's withStructuredOutput with jsonSchema method for
   * type-safe responses that are validated at runtime.
   *
   * @param schema - Zod schema defining the expected response structure
   * @param budgetTokens - Optional thinking budget (enables extended thinking if provided)
   * @returns A runnable that returns validated responses
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getStructuredModel(schema: ZodSchema<any>, budgetTokens?: number): Runnable<string, any> {
    const baseModel = budgetTokens ? this.getThinkingModel(budgetTokens) : this.getModel()
    // Cast to any to avoid excessive type instantiation from LangChain's complex generics
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (baseModel as any).withStructuredOutput(schema, { method: "jsonSchema" })
  }
}
