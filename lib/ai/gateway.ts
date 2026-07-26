import { createMessage } from "@/lib/ai/conversation";
import { createOpenAIProvider } from "@/lib/ai/providers/openai";
import {
  buildMockProductRecommendation,
  buildProductRecommendationContext,
  parseProductRecommendationResponse,
  PRODUCT_RECOMMENDATION_JSON_SCHEMA,
  PRODUCT_RECOMMENDATION_SYSTEM_PROMPT,
} from "@/lib/ai/recommendation";
import {
  buildGatewayContextPrompt,
  getMockGatewayResponse,
  parseDecisionActionFromContext,
} from "@/lib/ai/prompts";
import type {
  GenerateAssistantResponseInput,
  GenerateAssistantResponseResult,
  GenerateProductRecommendationInput,
  LLMCompletionRequest,
  LLMCompletionResponse,
  LLMProvider,
  ProductRecommendation,
} from "@/lib/ai/types";

const FALLBACK_ASSISTANT_MESSAGE =
  "I'm having trouble responding right now. Please try again in a moment.";

function createMockProvider(): LLMProvider {
  return {
    complete: mockLLMProvider,
  };
}

function resolveDefaultProvider(): LLMProvider {
  if (process.env.OPENAI_API_KEY) {
    return createOpenAIProvider();
  }

  return createMockProvider();
}

let activeProvider: LLMProvider = createMockProvider();

/**
 * Replace the default LLM provider (e.g. with OpenAI).
 * This is the only integration point for external LLM services.
 */
export function setLLMProvider(provider: LLMProvider): void {
  activeProvider = provider;
}

export function getLLMProvider(): LLMProvider {
  return activeProvider;
}

export function initializeGatewayProvider(): LLMProvider {
  activeProvider = resolveDefaultProvider();
  return activeProvider;
}

/**
 * Single entry point for generating assistant responses.
 * No other module should call an LLM directly.
 */
export async function generateAssistantResponse(
  input: GenerateAssistantResponseInput,
  options?: { provider?: LLMProvider },
): Promise<GenerateAssistantResponseResult> {
  const provider = options?.provider ?? activeProvider;
  const contextPrompt = [
    buildGatewayContextPrompt(input.planner, input.decision),
    input.additionalContext,
  ]
    .filter(Boolean)
    .join("\n\n");

  const request: LLMCompletionRequest = {
    systemPrompt: input.systemPrompt,
    messages: input.conversation.messages,
    contextPrompt,
    tools: input.tools,
  };

  try {
    const response = await provider.complete(request);

    if (response.finishReason === "tool_calls" && response.toolCalls?.length) {
      return {
        message: createMessage("assistant", response.content),
        toolCalls: response.toolCalls,
      };
    }

    return {
      message: createMessage("assistant", response.content),
    };
  } catch (error) {
    console.error("[generateAssistantResponse]", error);

    return {
      message: createMessage("assistant", FALLBACK_ASSISTANT_MESSAGE),
    };
  }
}

/**
 * Generates a structured shopping recommendation from verified product listings.
 * This is the only entry point for product recommendation LLM calls.
 */
export async function generateProductRecommendation(
  input: GenerateProductRecommendationInput,
  options?: { provider?: LLMProvider },
): Promise<ProductRecommendation | null> {
  if (input.products.length === 0) {
    return null;
  }

  const provider = options?.provider ?? activeProvider;
  const contextPrompt = buildProductRecommendationContext(
    input.conversation,
    input.planner,
    input.products,
  );

  const request: LLMCompletionRequest = {
    systemPrompt: PRODUCT_RECOMMENDATION_SYSTEM_PROMPT,
    messages: input.conversation.messages,
    contextPrompt,
    jsonSchema: PRODUCT_RECOMMENDATION_JSON_SCHEMA,
  };

  try {
    const response = await provider.complete(request);
    const parsed = parseProductRecommendationResponse(input.products, response.content);

    if (parsed) {
      return parsed;
    }
  } catch (error) {
    console.error("[generateProductRecommendation]", error);
  }

  return buildMockProductRecommendation(input.products);
}

/**
 * Streaming-ready entry point for future UI integration.
 */
export async function streamAssistantResponse(
  input: GenerateAssistantResponseInput,
  onDelta: (delta: string) => void,
  options?: { provider?: LLMProvider },
): Promise<GenerateAssistantResponseResult> {
  const provider = options?.provider ?? activeProvider;

  if (!provider.completeStream) {
    const result = await generateAssistantResponse(input, options);
    onDelta(result.message.content);
    return result;
  }

  const request = buildLLMCompletionRequest(input);

  try {
    const iterator = provider.completeStream(request);
    let content = "";

    while (true) {
      const { value, done } = await iterator.next();

      if (done) {
        const finalContent = value.content.trim() || content.trim();
        return {
          message: createMessage("assistant", finalContent || FALLBACK_ASSISTANT_MESSAGE),
        };
      }

      content += value;
      onDelta(value);
    }
  } catch (error) {
    console.error("[streamAssistantResponse]", error);

    return {
      message: createMessage("assistant", FALLBACK_ASSISTANT_MESSAGE),
    };
  }
}

/**
 * Architecture stub used when OPENAI_API_KEY is not configured.
 */
async function mockLLMProvider(request: LLMCompletionRequest): Promise<LLMCompletionResponse> {
  if (request.tools?.length) {
    return {
      content: "",
      toolCalls: [],
      finishReason: "tool_calls",
    };
  }

  if (request.jsonSchema?.name === PRODUCT_RECOMMENDATION_JSON_SCHEMA.name) {
    const productsMatch = request.contextPrompt.match(
      /Verified product listings \(use ONLY these — do not invent prices, stock, or stores\):\n([\s\S]+?)\n\nChoose exactly one primary recommendation\./,
    );

    if (productsMatch) {
      try {
        const products = JSON.parse(productsMatch[1]) as GenerateProductRecommendationInput["products"];
        const mockRecommendation = buildMockProductRecommendation(products);

        if (mockRecommendation) {
          return {
            content: JSON.stringify({
              recommendation: mockRecommendation.recommendation,
              reasoning: mockRecommendation.reasoning,
              recommendedProductUrl: mockRecommendation.recommendedProduct.url,
              alternativeProductUrls: mockRecommendation.alternatives.map((product) => product.url),
            }),
            finishReason: "stop",
          };
        }
      } catch {
        // Fall through to generic mock handling.
      }
    }
  }

  const decisionAction = parseDecisionActionFromContext(request.contextPrompt);
  if (decisionAction) {
    return {
      content: getMockGatewayResponse(decisionAction),
      finishReason: "stop",
    };
  }

  const instructionLine = request.contextPrompt
    .split("\n")
    .find((line) => line.startsWith("Instruction: "))
    ?.replace("Instruction: ", "");

  return {
    content: instructionLine ?? request.contextPrompt,
    finishReason: "stop",
  };
}

/**
 * Builds the request shape consumed by LLM providers.
 */
export function buildLLMCompletionRequest(input: GenerateAssistantResponseInput): LLMCompletionRequest {
  return {
    systemPrompt: input.systemPrompt,
    messages: input.conversation.messages,
    contextPrompt: [
      buildGatewayContextPrompt(input.planner, input.decision),
      input.additionalContext,
    ]
      .filter(Boolean)
      .join("\n\n"),
    tools: input.tools,
  };
}
