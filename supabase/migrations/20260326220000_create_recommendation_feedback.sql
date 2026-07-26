-- Store user feedback on AI product recommendations

CREATE TABLE public.recommendation_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  helpful BOOLEAN NOT NULL,
  comment TEXT,
  recommended_store TEXT,
  recommended_title TEXT,
  offer_count INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX recommendation_feedback_created_at_idx
  ON public.recommendation_feedback (created_at DESC);

CREATE INDEX recommendation_feedback_helpful_idx
  ON public.recommendation_feedback (helpful);

ALTER TABLE public.recommendation_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert recommendation feedback" ON public.recommendation_feedback;
CREATE POLICY "Public insert recommendation feedback"
ON public.recommendation_feedback
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
