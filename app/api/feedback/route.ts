import { recordRecommendationFeedback } from "@/lib/services/feedbackService";

export const dynamic = "force-dynamic";

type FeedbackRequestBody = {
  helpful?: boolean;
  comment?: string | null;
  recommendedStore?: string | null;
  recommendedTitle?: string | null;
  offerCount?: number | null;
};

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as FeedbackRequestBody;

    if (typeof body.helpful !== "boolean") {
      return Response.json({ error: "helpful is required." }, { status: 400 });
    }

    await recordRecommendationFeedback({
      helpful: body.helpful,
      comment: body.comment,
      recommendedStore: body.recommendedStore,
      recommendedTitle: body.recommendedTitle,
      offerCount: body.offerCount,
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[POST /api/feedback]", error);
    return Response.json({ error: "Could not save feedback." }, { status: 500 });
  }
}
