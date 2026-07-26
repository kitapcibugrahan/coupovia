-- Track offer link clicks for analytics

CREATE TABLE public.offer_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id UUID NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  ip_address TEXT,
  referrer TEXT
);

CREATE INDEX offer_clicks_offer_id_idx ON public.offer_clicks (offer_id);

ALTER TABLE public.offer_clicks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert offer clicks" ON public.offer_clicks;
CREATE POLICY "Public insert offer clicks"
ON public.offer_clicks
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
