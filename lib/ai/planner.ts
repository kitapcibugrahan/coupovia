import { Intent } from "@/lib/ai/intent";
import type {
  ExtractedPreferences,
  NextAction,
  PlannerFn,
  PlannerInput,
  PlannerResult,
  PreferenceKey,
} from "@/lib/ai/types";

const BUY_PATTERNS = [/i want (?:to buy )?a?n? /i, /i want /i, /looking for /i, /need (?:a|an) /i, /buy (?:a|an) /i];
const COMPARE_PATTERNS = [/compare /i, /\bvs\.?\b/i, /which is better/i, /difference between/i];
const CHEAPER_PATTERNS = [/cheaper/i, /best price/i, /lowest price/i, /find (?:a )?deal/i];
const ADVICE_PATTERNS = [/should i /i, /worth it/i, /recommend/i, /advice/i, /is it good/i];
const TRACK_PATTERNS = [/track price/i, /price alert/i, /notify me when/i, /price drop/i];

const KNOWN_BRANDS = [
  "dyson",
  "apple",
  "samsung",
  "sony",
  "philips",
  "bosch",
  "lg",
  "xiaomi",
  "lenovo",
  "nike",
  "adidas",
];

const CATEGORY_HINTS: Record<string, string> = {
  airwrap: "hair care",
  supurge: "vacuum",
  vacuum: "vacuum",
  phone: "smartphones",
  iphone: "smartphones",
  laptop: "laptops",
  tv: "televisions",
  headphones: "audio",
};

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function detectIntent(message: string): Intent {
  if (COMPARE_PATTERNS.some((pattern) => pattern.test(message))) {
    return Intent.COMPARE_PRODUCTS;
  }

  if (CHEAPER_PATTERNS.some((pattern) => pattern.test(message))) {
    return Intent.FIND_CHEAPER;
  }

  if (ADVICE_PATTERNS.some((pattern) => pattern.test(message))) {
    return Intent.ASK_ADVICE;
  }

  if (TRACK_PATTERNS.some((pattern) => pattern.test(message))) {
    return Intent.TRACK_PRICE;
  }

  if (BUY_PATTERNS.some((pattern) => pattern.test(message))) {
    return Intent.BUY_PRODUCT;
  }

  return Intent.GENERAL_QUESTION;
}

function extractProduct(message: string): string | null {
  const buyMatch = message.match(/(?:i want (?:to buy )?(?:a|an)?|looking for (?:a|an)?|need (?:a|an)?|buy (?:a|an)?)\s+(.+)/i);
  if (buyMatch?.[1]) {
    return normalizeText(buyMatch[1]).replace(/[.?!]+$/, "");
  }

  return null;
}

function extractBrand(message: string, product: string | null): string | null {
  const haystack = `${message} ${product ?? ""}`.toLowerCase();

  for (const brand of KNOWN_BRANDS) {
    if (haystack.includes(brand)) {
      return brand.charAt(0).toUpperCase() + brand.slice(1);
    }
  }

  return null;
}

function inferCategory(message: string, product: string | null): string | null {
  const haystack = `${message} ${product ?? ""}`.toLowerCase();

  for (const [hint, category] of Object.entries(CATEGORY_HINTS)) {
    if (haystack.includes(hint)) {
      return category;
    }
  }

  return null;
}

function parseBudget(message: string): number | null {
  const match = message.match(/(?:₺|try|tl)?\s*(\d[\d.,]*)\s*(?:₺|try|tl)?/i);
  if (!match?.[1]) {
    return null;
  }

  const normalized = match[1].replace(/\./g, "").replace(",", ".");
  const budget = Number(normalized);

  return Number.isFinite(budget) ? Math.round(budget) : null;
}

function parseUrgency(message: string): ExtractedPreferences["urgency"] {
  if (/urgent|asap|today|immediately|right now/i.test(message)) {
    return "high";
  }

  if (/soon|this week|quickly/i.test(message)) {
    return "medium";
  }

  if (/no rush|whenever|not urgent/i.test(message)) {
    return "low";
  }

  return null;
}

function extractPreferencesFromMessage(message: string): Partial<ExtractedPreferences> {
  const product = extractProduct(message);
  const brand = extractBrand(message, product);
  const category = inferCategory(message, product);
  const budget = parseBudget(message);
  const urgency = parseUrgency(message);

  return {
    ...(product ? { product } : {}),
    ...(brand ? { brand } : {}),
    ...(category ? { category } : {}),
    ...(budget !== null ? { budget } : {}),
    ...(urgency ? { urgency } : {}),
  };
}

function mergeExtractedPreferences(
  conversationPreferences: ExtractedPreferences,
  messagePreferences: Partial<ExtractedPreferences>,
): ExtractedPreferences {
  return {
    product: messagePreferences.product ?? conversationPreferences.product,
    budget: messagePreferences.budget ?? conversationPreferences.budget,
    category: messagePreferences.category ?? conversationPreferences.category,
    brand: messagePreferences.brand ?? conversationPreferences.brand,
    urgency: messagePreferences.urgency ?? conversationPreferences.urgency,
  };
}

function getMissingInformation(intent: Intent, preferences: ExtractedPreferences): PreferenceKey[] {
  switch (intent) {
    case Intent.BUY_PRODUCT:
    case Intent.FIND_CHEAPER:
      return (["product", "budget", "category", "brand", "urgency"] as const).filter(
        (key) => preferences[key] === null,
      );
    case Intent.COMPARE_PRODUCTS:
      return preferences.product === null ? ["product"] : [];
    case Intent.TRACK_PRICE:
      return preferences.product === null ? ["product"] : [];
    case Intent.ASK_ADVICE:
    case Intent.GENERAL_QUESTION:
    default:
      return [];
  }
}

function resolveNextAction(intent: Intent, missingInformation: PreferenceKey[]): NextAction {
  if (missingInformation.length === 0) {
    switch (intent) {
      case Intent.BUY_PRODUCT:
        return "SEARCH_PRODUCTS";
      case Intent.COMPARE_PRODUCTS:
        return "COMPARE_PRODUCTS";
      case Intent.FIND_CHEAPER:
        return "FIND_DEALS";
      case Intent.ASK_ADVICE:
        return "PROVIDE_ADVICE";
      case Intent.TRACK_PRICE:
        return "TRACK_PRICE";
      case Intent.GENERAL_QUESTION:
      default:
        return "ANSWER_QUESTION";
    }
  }

  const priority: PreferenceKey[] = ["product", "budget", "category", "brand", "urgency"];
  const nextMissing = priority.find((key) => missingInformation.includes(key));

  switch (nextMissing) {
    case "product":
      return "ASK_PRODUCT";
    case "budget":
      return "ASK_BUDGET";
    case "category":
      return "ASK_CATEGORY";
    case "brand":
      return "ASK_BRAND";
    case "urgency":
      return "ASK_URGENCY";
    default:
      return intent === Intent.GENERAL_QUESTION ? "ANSWER_QUESTION" : "GREET";
  }
}

export const plan: PlannerFn = ({ userMessage, conversation }: PlannerInput): PlannerResult => {
  const normalizedMessage = normalizeText(userMessage);
  const intent = detectIntent(normalizedMessage);
  const messagePreferences = extractPreferencesFromMessage(normalizedMessage);
  const mergedPreferences = mergeExtractedPreferences(
    conversation?.preferences ?? {
      product: null,
      budget: null,
      category: null,
      brand: null,
      urgency: null,
    },
    messagePreferences,
  );

  const missingInformation = getMissingInformation(intent, mergedPreferences);
  const nextAction = resolveNextAction(intent, missingInformation);

  return {
    intent,
    nextAction,
    missingInformation,
    extractedPreferences: messagePreferences,
  };
};

export function createPlanner(customPlanner?: PlannerFn): PlannerFn {
  return customPlanner ?? plan;
}
