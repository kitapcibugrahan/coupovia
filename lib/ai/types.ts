import type { Intent } from "@/lib/ai/intent";

export type MessageRole = "user" | "assistant" | "system";

export type AgentMessage = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type Urgency = "low" | "medium" | "high";

export type PreferenceKey = "budget" | "category" | "brand" | "urgency" | "product";

export type ExtractedPreferences = {
  product: string | null;
  budget: number | null;
  category: string | null;
  brand: string | null;
  urgency: Urgency | null;
};

export type ConversationStage =
  | "initial"
  | "discovery"
  | "planning"
  | "execution"
  | "complete";

export type ConversationState = {
  id: string;
  messages: AgentMessage[];
  preferences: ExtractedPreferences;
  stage: ConversationStage;
};

export type NextAction =
  | "ASK_BUDGET"
  | "ASK_CATEGORY"
  | "ASK_BRAND"
  | "ASK_URGENCY"
  | "ASK_PRODUCT"
  | "SEARCH_PRODUCTS"
  | "COMPARE_PRODUCTS"
  | "FIND_DEALS"
  | "PROVIDE_ADVICE"
  | "TRACK_PRICE"
  | "ANSWER_QUESTION"
  | "GREET";

export type PlannerInput = {
  userMessage: string;
  conversation?: ConversationState;
};

export type PlannerResult = {
  intent: Intent;
  nextAction: NextAction;
  missingInformation: PreferenceKey[];
  extractedPreferences: Partial<ExtractedPreferences>;
};

export type PlannerFn = (input: PlannerInput) => PlannerResult;

export type DecisionAction =
  | "ASK_BUDGET"
  | "ASK_BRAND"
  | "ASK_CATEGORY"
  | "ASK_URGENCY"
  | "SEARCH_PRODUCTS"
  | "SCRAPE_PRODUCTS"
  | "GENERATE_RECOMMENDATION";

export type DecisionResult = {
  action: DecisionAction;
  reason: string;
};

export type AIToolDefinition = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
};

export type AIToolCall = {
  id: string;
  name: string;
  arguments: string;
};

export type LLMJsonSchema = {
  name: string;
  schema: Record<string, unknown>;
};

export type LLMCompletionRequest = {
  systemPrompt: string;
  messages: AgentMessage[];
  contextPrompt: string;
  tools?: AIToolDefinition[];
  jsonSchema?: LLMJsonSchema;
};

export type LLMCompletionResponse = {
  content: string;
  toolCalls?: AIToolCall[];
  finishReason: "stop" | "tool_calls";
};

export type LLMProvider = {
  complete: (request: LLMCompletionRequest) => Promise<LLMCompletionResponse>;
  completeStream?: (request: LLMCompletionRequest) => AsyncGenerator<string, LLMCompletionResponse>;
};

export type ProductOfferBadge = "Recommended" | "Alternative";

export type ProductPriceHistory = {
  productId: string;
  lowestPrice?: number;
  highestPrice?: number;
  averagePrice30d?: number;
  lastUpdated?: string;
  currentVsAveragePercent?: number | null;
  isLowestRecorded?: boolean;
  insight?: string | null;
};

export type ProductOffer = {
  id: string;
  productId: string;
  store: string;
  title: string;
  url: string;
  price?: number;
  currency?: "TRY";
  formattedPrice: string;
  thumbnail?: string;
  inStock?: boolean;
  badge?: ProductOfferBadge;
  isRecommended?: boolean;
  isAlternative?: boolean;
  recommendationRank: number;
  priceHistory?: ProductPriceHistory;
};

export type RecommendationProduct = {
  store: string;
  title: string;
  price?: number;
  currency?: "TRY";
  inStock?: boolean;
  url: string;
  priceHistoryInsight?: string | null;
};

export type ProductRecommendation = {
  recommendation: string;
  reasoning: string;
  recommendedProduct: RecommendationProduct;
  alternatives: RecommendationProduct[];
};

export type GenerateProductRecommendationInput = {
  conversation: ConversationState;
  planner: PlannerResult;
  products: RecommendationProduct[];
};

export type ChatTurnRequest = {
  conversation: ConversationState;
  message: string;
};

export type ChatTurnResponse = {
  conversation?: ConversationState;
  assistantMessage?: AgentMessage;
  systemMessage?: string;
  productOffers?: ProductOffer[];
  error?: string;
};

export class GatewayError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = "GatewayError";
    if (options?.cause) {
      this.cause = options.cause;
    }
  }
}

export type GenerateAssistantResponseInput = {
  conversation: ConversationState;
  planner: PlannerResult;
  decision: DecisionResult;
  systemPrompt: string;
  tools?: AIToolDefinition[];
  additionalContext?: string;
};

export type GenerateAssistantResponseResult = {
  message: AgentMessage;
  toolCalls?: AIToolCall[];
};
