-- Track chat recommendation product link clicks for analytics

CREATE TABLE public.product_offer_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store TEXT NOT NULL,
  product_title TEXT NOT NULL,
  product_url TEXT NOT NULL,
  recommendation_rank INTEGER NOT NULL,
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  referrer TEXT
);

CREATE INDEX product_offer_clicks_store_idx ON public.product_offer_clicks (store);
CREATE INDEX product_offer_clicks_clicked_at_idx ON public.product_offer_clicks (clicked_at DESC);

ALTER TABLE public.product_offer_clicks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert product offer clicks" ON public.product_offer_clicks;
CREATE POLICY "Public insert product offer clicks"
ON public.product_offer_clicks
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
