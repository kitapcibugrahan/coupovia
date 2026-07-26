import type {
  ConversationState,
  PlannerResult,
  ProductRecommendation,
  RecommendationProduct,
} from "@/lib/ai/types";

export const PRODUCT_RECOMMENDATION_JSON_SCHEMA = {
  name: "product_recommendation",
  schema: {
    type: "object",
    properties: {
      recommendation: {
        type: "string",
        description:
          "Natural conversational message for the user explaining the primary recommendation, including why this product, why this store, and why not the others.",
      },
      reasoning: {
        type: "string",
        description: "Detailed internal reasoning for the recommendation.",
      },
      recommendedProductUrl: {
        type: "string",
        description: "URL of the recommended product from the provided list.",
      },
      alternativeProductUrls: {
        type: "array",
        items: { type: "string" },
        description: "URLs of all non-recommended products from the provided list.",
      },
    },
    required: ["recommendation", "reasoning", "recommendedProductUrl", "alternativeProductUrls"],
    additionalProperties: false,
  },
} as const;

const STORE_DISPLAY_NAMES: Record<string, string> = {
  amazon: "Amazon TR",
  mediamarkt: "MediaMarkt",
  trendyol: "Trendyol",
  hepsiburada: "Hepsiburada",
  teknosa: "Teknosa",
};

type ParsedRecommendationResponse = {
  recommendation: string;
  reasoning: string;
  recommendedProductUrl: string;
  alternativeProductUrls: string[];
};

function getStoreDisplayName(store: string): string {
  return STORE_DISPLAY_NAMES[store] ?? store;
}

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

function findProductByUrl(products: RecommendationProduct[], url: string): RecommendationProduct | undefined {
  const normalized = normalizeUrl(url);
  return products.find((product) => normalizeUrl(product.url) === normalized);
}

export function toRecommendationProducts(
  results: Array<{
    store: string;
    title: string;
    url: string;
    price?: number;
    currency?: "TRY";
    inStock?: boolean;
    priceHistory?: { insight?: string | null };
  }>,
): RecommendationProduct[] {
  return results.map((result) => ({
    store: result.store,
    title: result.title,
    url: result.url,
    price: result.price,
    currency: result.currency,
    inStock: result.inStock,
    priceHistoryInsight: result.priceHistory?.insight ?? null,
  }));
}

export function buildProductRecommendationContext(
  conversation: ConversationState,
  planner: PlannerResult,
  products: RecommendationProduct[],
): string {
  const { preferences } = conversation;
  const preferenceLines = [
    preferences.product ? `Product: ${preferences.product}` : null,
    preferences.budget != null ? `Budget: ${formatTryPrice(preferences.budget)}` : null,
    preferences.brand ? `Brand: ${preferences.brand}` : null,
    preferences.category ? `Category: ${preferences.category}` : null,
    preferences.urgency ? `Urgency: ${preferences.urgency}` : null,
  ].filter(Boolean);

  return [
    "Decision action: GENERATE_RECOMMENDATION",
    "Decision reason: Search and scraping complete; recommend one primary product from verified listings.",
    `Intent: ${planner.intent}`,
    preferenceLines.length > 0 ? `User preferences:\n${preferenceLines.join("\n")}` : "User preferences: none collected",
    "Verified product listings (use ONLY these — do not invent prices, stock, or stores):",
    JSON.stringify(
      products.map((product) => ({
        store: product.store,
        title: product.title,
        url: product.url,
        price: product.price,
        currency: product.currency,
        inStock: product.inStock,
        priceHistoryInsight: product.priceHistoryInsight,
      })),
      null,
      2,
    ),
    "Choose exactly one primary recommendation.",
    "Explain why this product, why this store, and why not the other options.",
    "Prefer in-stock listings with verified prices when they fit the user's budget and urgency.",
    "Order alternativeProductUrls from strongest fallback to weakest. Use price as one ranking signal alongside availability, store reliability, and budget fit.",
    "When priceHistoryInsight is provided for a listing, factor historical pricing into the recommendation and mention timing when relevant.",
  ].join("\n\n");
}

export const PRODUCT_RECOMMENDATION_SYSTEM_PROMPT = `You are Coupovia's recommendation engine for shoppers in Türkiye.

Given verified product listings and user preferences, choose ONE primary product to recommend.

Rules:
- Use only the provided product listings.
- Never invent prices, stock levels, stores, or URLs.
- Weigh price, availability, store reliability, and fit with the user's budget and urgency.
- Compare options across all listed stores (MediaMarkt, Trendyol, Hepsiburada, Amazon TR, Teknosa) before choosing one primary recommendation.
- Use price as one ranking signal alongside availability, store reliability, and budget fit.
- Order alternativeProductUrls from best fallback option to weakest.
- When priceHistoryInsight is available, use it to explain whether the current price looks high, fair, or historically low.
- The recommendation message should sound natural, warm, and concise — like a knowledgeable friend.
- Mention why this product, why this store, and briefly why the other options are not the best fit.
- Do not mention affiliate links or commissions.`;

export function mapParsedRecommendation(
  products: RecommendationProduct[],
  parsed: ParsedRecommendationResponse,
): ProductRecommendation | null {
  const recommendedProduct = findProductByUrl(products, parsed.recommendedProductUrl);

  if (!recommendedProduct) {
    return null;
  }

  const alternativeUrls = new Set(parsed.alternativeProductUrls.map(normalizeUrl));
  const alternatives = parsed.alternativeProductUrls
    .map((url) => findProductByUrl(products, url))
    .filter((product): product is RecommendationProduct => product != null);

  for (const product of products) {
    const url = normalizeUrl(product.url);
    if (
      url !== normalizeUrl(recommendedProduct.url) &&
      !alternatives.some((alternative) => normalizeUrl(alternative.url) === url) &&
      (alternativeUrls.size === 0 || alternativeUrls.has(url))
    ) {
      alternatives.push(product);
    }
  }

  if (!parsed.recommendation.trim()) {
    return null;
  }

  return {
    recommendation: parsed.recommendation.trim(),
    reasoning: parsed.reasoning.trim(),
    recommendedProduct,
    alternatives,
  };
}

export function parseProductRecommendationResponse(
  products: RecommendationProduct[],
  content: string,
): ProductRecommendation | null {
  try {
    const parsed = JSON.parse(content) as ParsedRecommendationResponse;
    return mapParsedRecommendation(products, parsed);
  } catch {
    return null;
  }
}

function scoreProduct(product: RecommendationProduct): number {
  let score = 0;

  if (product.inStock === true) {
    score += 100;
  } else if (product.inStock === false) {
    score -= 50;
  }

  if (product.price != null) {
    score += 40;
    score -= product.price / 100_000;
  }

  return score;
}

export function buildMockProductRecommendation(products: RecommendationProduct[]): ProductRecommendation | null {
  if (products.length === 0) {
    return null;
  }

  const recommendedProduct = [...products].sort((left, right) => scoreProduct(right) - scoreProduct(left))[0];
  const alternatives = products
    .filter((product) => product.url !== recommendedProduct.url)
    .sort((left, right) => scoreProduct(right) - scoreProduct(left));
  const storeName = getStoreDisplayName(recommendedProduct.store);
  const priceText =
    recommendedProduct.price != null ? ` at ${formatTryPrice(recommendedProduct.price)}` : "";
  const historyText = recommendedProduct.priceHistoryInsight
    ? ` ${recommendedProduct.priceHistoryInsight}`
    : "";
  const stockText =
    recommendedProduct.inStock === true
      ? " It is currently in stock."
      : recommendedProduct.inStock === false
        ? " Note that it appears to be out of stock."
        : "";

  const alternativeSummary =
    alternatives.length > 0
      ? ` The other ${alternatives.length} option${alternatives.length === 1 ? "" : "s"} either cost more, have weaker availability data, or come from stores that are a less balanced fit for this purchase.`
      : "";

  return {
    recommendation: `I found ${products.length} product${products.length === 1 ? "" : "s"}.\n\nI recommend the ${storeName} option${priceText} because it offers the best balance of price, availability, and seller reliability.${stockText}${historyText}${alternativeSummary}`,
    reasoning: `Selected ${recommendedProduct.title} from ${storeName} based on verified price, stock status, and store reliability.`,
    recommendedProduct,
    alternatives,
  };
}
