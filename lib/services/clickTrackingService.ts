import { supabase } from "@/lib/supabase";

export type ProductOfferClickInput = {
  store: string;
  productTitle: string;
  productUrl: string;
  recommendationRank: number;
  userAgent?: string | null;
  referrer?: string | null;
};

export async function recordProductOfferClick(input: ProductOfferClickInput): Promise<void> {
  const { error } = await supabase.from("product_offer_clicks").insert({
    store: input.store,
    product_title: input.productTitle,
    product_url: input.productUrl,
    recommendation_rank: input.recommendationRank,
    user_agent: input.userAgent ?? null,
    referrer: input.referrer ?? null,
  });

  if (error) {
    console.error("[recordProductOfferClick]", error);
  }
}
