import type { DecisionAction, DecisionResult, NextAction, PlannerResult } from "@/lib/ai/types";

export const SHOPPING_AGENT_SYSTEM_PROMPT = `You are Coupovia, an AI shopping assistant for shoppers in Türkiye.

Your job is to help users buy smarter by understanding what they need, gathering the right preferences, and recommending the best options across Turkish retailers.

Rules:
- Be concise, warm, and helpful.
- Ask one clarifying question at a time when information is missing.
- Never invent prices, coupons, stock levels, or store listings.
- Prefer Turkish Lira (TRY) when discussing budget.
- Focus on understanding budget, category, brand, urgency, and the exact product before recommending anything.`;

export const INTENT_CLASSIFIER_PROMPT = `Classify the user's shopping intent into one of:
BUY_PRODUCT, COMPARE_PRODUCTS, FIND_CHEAPER, ASK_ADVICE, TRACK_PRICE, GENERAL_QUESTION.

Return only the intent label.`;

export const ACTION_PROMPTS: Record<NextAction, string> = {
  GREET:
    "Welcome the user and ask what they are shopping for today. Keep it to one or two short sentences.",
  ASK_PRODUCT:
    "Ask the user which product they want to buy. Keep the question direct and friendly.",
  ASK_BUDGET:
    "Ask the user for their budget in TRY. Explain that it helps you recommend the right options.",
  ASK_CATEGORY:
    "Ask the user which product category they are interested in.",
  ASK_BRAND:
    "Ask the user if they have a preferred brand.",
  ASK_URGENCY:
    "Ask the user how soon they need the product.",
  SEARCH_PRODUCTS:
    "Tell the user you are ready to search for matching products once all required preferences are collected.",
  COMPARE_PRODUCTS:
    "Ask the user which products they want compared, or confirm the comparison set.",
  FIND_DEALS:
    "Tell the user you will look for cheaper options once you know the exact product and budget.",
  PROVIDE_ADVICE:
    "Provide balanced shopping advice based on the user's question without inventing unavailable product data.",
  TRACK_PRICE:
    "Confirm the product the user wants to track and explain that price tracking will be set up.",
  ANSWER_QUESTION:
    "Answer the user's shopping-related question clearly and briefly.",
};

export function getActionPrompt(action: NextAction): string {
  return ACTION_PROMPTS[action];
}

export const DECISION_ACTION_PROMPTS: Record<DecisionAction, string> = {
  ASK_BUDGET: ACTION_PROMPTS.ASK_BUDGET,
  ASK_CATEGORY: ACTION_PROMPTS.ASK_CATEGORY,
  ASK_BRAND: ACTION_PROMPTS.ASK_BRAND,
  ASK_URGENCY: ACTION_PROMPTS.ASK_URGENCY,
  SEARCH_PRODUCTS: ACTION_PROMPTS.SEARCH_PRODUCTS,
  SCRAPE_PRODUCTS:
    "Tell the user you are checking live product pages for current prices and availability. Do not invent any data.",
  GENERATE_RECOMMENDATION:
    "Provide a clear shopping recommendation based on the available context. Explain your reasoning. Never invent prices or stock.",
};

export function getDecisionActionPrompt(action: DecisionAction): string {
  return DECISION_ACTION_PROMPTS[action];
}

export function buildGatewayContextPrompt(planner: PlannerResult, decision: DecisionResult): string {
  const missing = planner.missingInformation.length > 0 ? planner.missingInformation.join(", ") : "none";

  return [
    `Intent: ${planner.intent}`,
    `Decision action: ${decision.action}`,
    `Decision reason: ${decision.reason}`,
    `Missing information: ${missing}`,
    `Instruction: ${getDecisionActionPrompt(decision.action)}`,
  ].join("\n");
}

export const MOCK_GATEWAY_RESPONSES: Record<DecisionAction, string> = {
  ASK_BUDGET:
    "Great choice.\n\nBefore I recommend anything, I'd like to understand your needs a little better.\n\nWhat's your **budget**?",
  ASK_CATEGORY:
    "Got it. Which category should I focus on — for example, hair care, electronics, or home appliances?",
  ASK_BRAND: "Do you have a preferred brand in mind, or are you open to alternatives?",
  ASK_URGENCY: "How soon are you planning to buy it?",
  SEARCH_PRODUCTS:
    "I have what I need to start searching. I'll look across Turkish retailers for the best options for you.",
  SCRAPE_PRODUCTS:
    "I'm checking live product pages for current prices and availability. This may take a moment.",
  GENERATE_RECOMMENDATION:
    "Based on what you've shared, I'll put together a recommendation once I have enough verified information.",
};

export function getMockGatewayResponse(action: DecisionAction): string {
  return MOCK_GATEWAY_RESPONSES[action];
}

export function parseDecisionActionFromContext(contextPrompt: string): DecisionAction | null {
  const actionLine = contextPrompt
    .split("\n")
    .find((line) => line.startsWith("Decision action: "))
    ?.replace("Decision action: ", "");

  if (!actionLine) {
    return null;
  }

  return actionLine as DecisionAction;
}

export function buildSearchResultsContext(
  productCount: number,
  offers: Array<{
    store: string;
    title: string;
    formattedPrice: string;
    inStock?: boolean;
    badge?: string;
    isRecommended?: boolean;
  }>,
): string {
  const offerLines = offers
    .map((offer) => {
      const flags = [
        offer.badge ? `badge: ${offer.badge}` : null,
        offer.isRecommended ? "recommended: yes" : null,
        offer.inStock === true ? "in stock" : offer.inStock === false ? "out of stock" : null,
      ]
        .filter(Boolean)
        .join(", ");

      return `- ${offer.store}: ${offer.title} at ${offer.formattedPrice}${flags ? ` (${flags})` : ""}`;
    })
    .join("\n");

  return [
    `Search results: ${productCount} products found.`,
    "Use only these listings. Do not invent prices, stores, or availability.",
    "Start by telling the user how many products you found.",
    "Then recommend the product marked as recommended and explain why it is the best balance of price, delivery, and seller reliability.",
    "Keep the response concise, calm, and helpful.",
    offerLines,
  ].join("\n");
}

export function buildRecommendationFallbackMessage(
  productCount: number,
  recommendedStore: string,
): string {
  return `I found ${productCount} products.\n\nI would recommend the ${recommendedStore} option because it offers the best balance between price, delivery and seller reliability.`;
}
