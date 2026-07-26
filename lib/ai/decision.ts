import { Intent } from "@/lib/ai/intent";
import { plan } from "@/lib/ai/planner";
import type {
  ConversationState,
  DecisionAction,
  DecisionResult,
  ExtractedPreferences,
  PreferenceKey,
} from "@/lib/ai/types";

const SHOPPING_INTENTS = new Set<Intent>([Intent.BUY_PRODUCT, Intent.FIND_CHEAPER]);

const REQUIRED_SHOPPING_PREFERENCES: PreferenceKey[] = [
  "product",
  "budget",
  "category",
  "brand",
  "urgency",
];

const PREFERENCE_QUESTION_PRIORITY = ["budget", "category", "brand", "urgency"] as const;

type QuestionPreference = (typeof PREFERENCE_QUESTION_PRIORITY)[number];

const PREFERENCE_TO_ACTION: Record<QuestionPreference, DecisionAction> = {
  budget: "ASK_BUDGET",
  category: "ASK_CATEGORY",
  brand: "ASK_BRAND",
  urgency: "ASK_URGENCY",
};

const PREFERENCE_REASONS: Record<QuestionPreference, string> = {
  budget: "Budget has not been collected yet.",
  category: "Budget is set, but category is still missing.",
  brand: "Budget and category are set, but brand preference is still missing.",
  urgency: "Budget, category, and brand are set, but urgency is still missing.",
};

function isActiveShoppingFlow(conversation: ConversationState): boolean {
  return (
    conversation.stage === "discovery" ||
    conversation.stage === "planning" ||
    conversation.preferences.product !== null
  );
}

function getLatestUserMessage(conversation: ConversationState): string | null {
  for (let index = conversation.messages.length - 1; index >= 0; index -= 1) {
    const message = conversation.messages[index];
    if (message.role === "user") {
      return message.content;
    }
  }

  return null;
}

function getMissingShoppingPreferences(preferences: ExtractedPreferences): PreferenceKey[] {
  return REQUIRED_SHOPPING_PREFERENCES.filter((key) => preferences[key] === null);
}

function hasAllShoppingPreferences(preferences: ExtractedPreferences): boolean {
  return getMissingShoppingPreferences(preferences).length === 0;
}

function resolvePreferenceQuestion(preferences: ExtractedPreferences): DecisionResult | null {
  for (const preference of PREFERENCE_QUESTION_PRIORITY) {
    if (preferences[preference] !== null) {
      continue;
    }

    return {
      action: PREFERENCE_TO_ACTION[preference],
      reason: PREFERENCE_REASONS[preference],
    };
  }

  if (!preferences.product) {
    return {
      action: "ASK_CATEGORY",
      reason: "Shopping preferences are mostly complete, but the target product is still unclear.",
    };
  }

  return null;
}

function resolveExecutionStep(conversation: ConversationState): DecisionResult {
  switch (conversation.stage) {
    case "execution":
      return {
        action: "SCRAPE_PRODUCTS",
        reason: "Search results are ready; scrape product pages for live prices and availability.",
      };
    case "complete":
      return {
        action: "GENERATE_RECOMMENDATION",
        reason: "Product data is ready; generate the final shopping recommendation.",
      };
    case "planning":
      return {
        action: "SEARCH_PRODUCTS",
        reason: "All required shopping preferences are collected; search stores for matching products.",
      };
    case "initial":
    case "discovery":
    default:
      return {
        action: "SEARCH_PRODUCTS",
        reason: "All required shopping preferences are collected; search stores for matching products.",
      };
  }
}

function resolveNonShoppingDecision(intent: Intent): DecisionResult {
  switch (intent) {
    case Intent.COMPARE_PRODUCTS:
      return {
        action: "GENERATE_RECOMMENDATION",
        reason: "User wants a product comparison; generate a recommendation from known context.",
      };
    case Intent.ASK_ADVICE:
      return {
        action: "GENERATE_RECOMMENDATION",
        reason: "User asked for shopping advice; generate a recommendation response.",
      };
    case Intent.TRACK_PRICE:
      return {
        action: "SEARCH_PRODUCTS",
        reason: "User wants price tracking; search for the product before setting up tracking.",
      };
    case Intent.GENERAL_QUESTION:
    default:
      return {
        action: "GENERATE_RECOMMENDATION",
        reason: "User asked a general shopping question; generate a helpful response.",
      };
  }
}

export function decideNextStep(conversation: ConversationState): DecisionResult {
  const latestUserMessage = getLatestUserMessage(conversation);

  if (!latestUserMessage) {
    return {
      action: "GENERATE_RECOMMENDATION",
      reason: "Conversation has not started yet; greet the user and understand their shopping goal.",
    };
  }

  const plannerResult = plan({
    userMessage: latestUserMessage,
    conversation,
  });

  const preferences = {
    ...conversation.preferences,
    ...plannerResult.extractedPreferences,
  };

  if (!SHOPPING_INTENTS.has(plannerResult.intent) && !isActiveShoppingFlow(conversation)) {
    return resolveNonShoppingDecision(plannerResult.intent);
  }

  const preferenceQuestion = resolvePreferenceQuestion(preferences);
  if (preferenceQuestion) {
    return preferenceQuestion;
  }

  if (!hasAllShoppingPreferences(preferences)) {
    const missingPreference = PREFERENCE_QUESTION_PRIORITY.find((key) => preferences[key] === null);

    if (missingPreference) {
      return {
        action: PREFERENCE_TO_ACTION[missingPreference],
        reason: PREFERENCE_REASONS[missingPreference],
      };
    }
  }

  return resolveExecutionStep(conversation);
}
