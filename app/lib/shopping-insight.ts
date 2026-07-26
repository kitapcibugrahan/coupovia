import type { SearchResult } from "@/app/lib/search";

type InsightPayload = {
  productName: string;
  offers: Array<{ store: string; price: string }>;
  coupons?: Array<{
    store: string;
    code: string;
    discount: string;
    discountType: string;
    expires: string;
  }>;
  campaigns?: Array<{
    bank: string;
    title: string;
    reward: string;
    rewardType: string;
    validUntil: string;
  }>;
  cashback?: Array<{
    store: string;
    provider: string;
    percent: string;
  }>;
};

function buildInsightPayload(result: SearchResult): InsightPayload | null {
  if (!result.product) {
    return null;
  }

  const payload: InsightPayload = {
    productName: result.product.name,
    offers: result.offers.map((offer) => ({
      store: offer.store.name,
      price: offer.formattedPrice,
    })),
  };

  if (result.coupons.length > 0) {
    payload.coupons = result.coupons.map((coupon) => ({
      store: coupon.store.name,
      code: coupon.code,
      discount: coupon.formattedDiscount,
      discountType: coupon.discountType,
      expires: coupon.formattedExpires,
    }));
  }

  if (result.campaigns.length > 0) {
    payload.campaigns = result.campaigns.map((campaign) => ({
      bank: campaign.bankName,
      title: campaign.campaignTitle,
      reward: campaign.formattedReward,
      rewardType: campaign.rewardType,
      validUntil: campaign.formattedEndDate,
    }));
  }

  if (result.cashbackSites.length > 0) {
    payload.cashback = result.cashbackSites.map((cashback) => ({
      store: cashback.store.name,
      provider: cashback.providerName,
      percent: cashback.formattedCashback,
    }));
  }

  const hasContent =
    payload.offers.length > 0 ||
    (payload.coupons?.length ?? 0) > 0 ||
    (payload.campaigns?.length ?? 0) > 0 ||
    (payload.cashback?.length ?? 0) > 0;

  return hasContent ? payload : null;
}

function trimToWordLimit(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) {
    return text.trim();
  }

  return `${words.slice(0, maxWords).join(" ")}…`;
}

export async function generateShoppingInsight(result: SearchResult): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("[generateShoppingInsight] OPENAI_API_KEY is not set");
    return null;
  }

  const payload = buildInsightPayload(result);
  if (!payload) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.3,
      max_tokens: 280,
      messages: [
        {
          role: "system",
          content:
            "Sen Coupovia için Türkçe alışveriş asistanısın. Yalnızca sana verilen JSON verisini özetleyerek kısa bir alışveriş önerisi yaz. Yeni fiyat, mağaza, kupon, kampanya veya cashback uydurma. Kupon veya kampanya dizisi yoksa onlardan bahsetme. En fazla 120 kelime kullan. Yardımcı, profesyonel ve kısa ol.",
        },
        {
          role: "user",
          content: JSON.stringify(payload, null, 2),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("[generateShoppingInsight]", response.status, errorBody);
    return null;
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    return null;
  }

  return trimToWordLimit(content, 120);
}
