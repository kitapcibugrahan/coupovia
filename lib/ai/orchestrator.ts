import {
  appendMessage,
  createMessage,
  mergePreferences,
  setConversationStage,
} from "@/lib/ai/conversation";
import { decideNextStep } from "@/lib/ai/decision";
import { generateAssistantResponse, generateProductRecommendation } from "@/lib/ai/gateway";
import { plan } from "@/lib/ai/planner";
import { SHOPPING_AGENT_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { toRecommendationProducts } from "@/lib/ai/recommendation";
import {
  dedupeSearchResults,
  searchProducts,
} from "@/lib/services/searchService";
import { attachPriceHistorySummaries, type PriceHistorySummary } from "@/lib/services/priceHistoryService";
import { scrapeOffer } from "@/lib/services/scrapeService";
import type {
  AgentMessage,
  ConversationState,
  DecisionResult,
  PlannerResult,
  ProductOffer,
  ProductRecommendation,
} from "@/lib/ai/types";
import type { SearchResult } from "@/lib/services/searchService";
import { SEARCH_SYSTEM_MESSAGE } from "@/lib/ai/constants";

export { SEARCH_SYSTEM_MESSAGE };

export type ProcessTurnResult = {
  conversation: ConversationState;
  planner: PlannerResult;
  decision: DecisionResult;
  assistantMessage?: AgentMessage;
  systemMessage?: string;
  productOffers?: ProductOffer[];
  productRecommendation?: ProductRecommendation;
};

function formatTryPrice(price: number): string {
  return `₺${price.toLocaleString("tr-TR")}`;
}

function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return url.trim();
  }
}

const SCRAPE_ENABLED_STORES = new Set(["amazon", "mediamarkt", "trendyol", "hepsiburada", "teknosa"]);

async function enrichSearchResults(results: SearchResult[]): Promise<SearchResult[]> {
  return Promise.all(
    results.map(async (result) => {
      if (!SCRAPE_ENABLED_STORES.has(result.store)) {
        return result;
      }

      try {
        const scraped = await scrapeOffer(result.store, result.url);

        return {
          ...result,
          title: scraped.productTitle,
          url: scraped.url,
          price: scraped.price,
          currency: scraped.currency,
          inStock: scraped.inStock,
        };
      } catch (error) {
        console.error("[enrichSearchResults]", result.url, error);
        return result;
      }
    }),
  );
}

function orderResultsForRecommendation(
  results: Array<SearchResult & { productId: string; priceHistory: PriceHistorySummary }>,
  recommendation: ProductRecommendation | null,
): Array<SearchResult & { productId: string; priceHistory: PriceHistorySummary }> {
  if (!recommendation) {
    return results;
  }

  const ordered: Array<SearchResult & { productId: string; priceHistory: PriceHistorySummary }> = [];
  const seen = new Set<string>();

  const appendByUrl = (url: string) => {
    const normalized = normalizeUrl(url);
    const match = results.find((result) => normalizeUrl(result.url) === normalized);

    if (match && !seen.has(normalized)) {
      seen.add(normalized);
      ordered.push(match);
    }
  };

  appendByUrl(recommendation.recommendedProduct.url);

  for (const alternative of recommendation.alternatives) {
    appendByUrl(alternative.url);
  }

  for (const result of results) {
    const normalized = normalizeUrl(result.url);
    if (!seen.has(normalized)) {
      seen.add(normalized);
      ordered.push(result);
    }
  }

  return ordered;
}

function prepareProductOffers(
  results: Array<SearchResult & { productId: string; priceHistory: PriceHistorySummary }>,
  recommendation: ProductRecommendation | null,
): ProductOffer[] {
  const recommendedUrl = recommendation
    ? normalizeUrl(recommendation.recommendedProduct.url)
    : null;
  const alternativeUrls = new Set(
    recommendation?.alternatives.map((product) => normalizeUrl(product.url)) ?? [],
  );

  const offers = results.map((result) => {
    const normalizedUrl = normalizeUrl(result.url);
    const isRecommended = recommendedUrl != null && normalizedUrl === recommendedUrl;
    const isAlternative =
      !isRecommended &&
      (alternativeUrls.size === 0
        ? recommendation != null
        : alternativeUrls.has(normalizedUrl));

    return {
      id: crypto.randomUUID(),
      productId: result.productId,
      store: result.store,
      title: result.title,
      url: result.url,
      price: result.price,
      currency: result.currency,
      formattedPrice: result.price != null ? formatTryPrice(result.price) : "Price unavailable",
      thumbnail: result.thumbnail,
      inStock: result.inStock,
      isRecommended,
      isAlternative,
      badge: isRecommended ? "Recommended" : isAlternative ? "Alternative" : undefined,
      recommendationRank: 0,
      priceHistory: {
        productId: result.priceHistory.productId,
        lowestPrice: result.priceHistory.lowestPrice ?? undefined,
        highestPrice: result.priceHistory.highestPrice ?? undefined,
        averagePrice30d: result.priceHistory.averagePrice30d ?? undefined,
        lastUpdated: result.priceHistory.lastUpdated ?? undefined,
        currentVsAveragePercent: result.priceHistory.currentVsAveragePercent,
        isLowestRecorded: result.priceHistory.isLowestRecorded,
        insight: result.priceHistory.insight,
      },
    } satisfies ProductOffer;
  });

  let rank = 1;

  for (const offer of offers.filter((item) => item.isRecommended)) {
    offer.recommendationRank = rank;
    rank += 1;
  }

  for (const offer of offers.filter((item) => item.isAlternative)) {
    offer.recommendationRank = rank;
    rank += 1;
  }

  for (const offer of offers.filter((item) => !item.isRecommended && !item.isAlternative)) {
    offer.recommendationRank = rank;
    rank += 1;
  }

  return offers.sort((left, right) => left.recommendationRank - right.recommendationRank);
}

function buildEmptyResultsMessage(): AgentMessage {
  return createMessage(
    "assistant",
    "I searched the stores but couldn't find matching products right now. Try a more specific product name or check back shortly.",
  );
}

export async function processUserTurn(
  conversation: ConversationState,
  userContent: string,
): Promise<ProcessTurnResult> {
  let state = appendMessage(conversation, "user", userContent);

  if (state.stage === "initial") {
    state = setConversationStage(state, "discovery");
  }

  const plannerResult = plan({
    userMessage: userContent,
    conversation: state,
  });

  state = mergePreferences(state, plannerResult.extractedPreferences);

  const decision = decideNextStep(state);

  if (decision.action === "SEARCH_PRODUCTS") {
    state = setConversationStage(state, "planning");

    const searchQuery = state.preferences.product ?? userContent;
    const searchResults = await searchProducts(searchQuery);
    const enrichedResults = await attachPriceHistorySummaries(
      dedupeSearchResults(await enrichSearchResults(searchResults)),
    );
    const recommendationProducts = toRecommendationProducts(enrichedResults);

    if (recommendationProducts.length === 0) {
      const assistantMessage = buildEmptyResultsMessage();
      state = appendMessage(state, "assistant", assistantMessage.content);
      state = setConversationStage(state, "complete");

      return {
        conversation: state,
        planner: plannerResult,
        decision,
        systemMessage: SEARCH_SYSTEM_MESSAGE,
        assistantMessage,
        productOffers: [],
      };
    }

    const productRecommendation = await generateProductRecommendation({
      conversation: state,
      planner: plannerResult,
      products: recommendationProducts,
    });

    const productOffers = prepareProductOffers(
      orderResultsForRecommendation(enrichedResults, productRecommendation),
      productRecommendation,
    );
    const assistantMessage = createMessage(
      "assistant",
      productRecommendation?.recommendation ??
        "I found some options, but I couldn't finalize a recommendation yet. Please try again in a moment.",
    );

    state = appendMessage(state, "assistant", assistantMessage.content);
    state = setConversationStage(state, "complete");

    return {
      conversation: state,
      planner: plannerResult,
      decision,
      systemMessage: SEARCH_SYSTEM_MESSAGE,
      assistantMessage,
      productOffers,
      productRecommendation: productRecommendation ?? undefined,
    };
  }

  const gatewayResult = await generateAssistantResponse({
    conversation: state,
    planner: plannerResult,
    decision,
    systemPrompt: SHOPPING_AGENT_SYSTEM_PROMPT,
  });

  state = appendMessage(state, "assistant", gatewayResult.message.content);

  return {
    conversation: state,
    planner: plannerResult,
    decision,
    assistantMessage: gatewayResult.message,
  };
}
