import { supabase } from "@/lib/supabase";

export type RecommendationFeedbackInput = {
  helpful: boolean;
  comment?: string | null;
  recommendedStore?: string | null;
  recommendedTitle?: string | null;
  offerCount?: number | null;
};

export async function recordRecommendationFeedback(input: RecommendationFeedbackInput): Promise<void> {
  const { error } = await supabase.from("recommendation_feedback").insert({
    helpful: input.helpful,
    comment: input.comment?.trim() || null,
    recommended_store: input.recommendedStore ?? null,
    recommended_title: input.recommendedTitle ?? null,
    offer_count: input.offerCount ?? null,
  });

  if (error) {
    console.error("[recordRecommendationFeedback]", error);
    throw error;
  }
}
