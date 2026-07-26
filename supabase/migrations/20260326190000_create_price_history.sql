-- Historical offer prices for trend tracking

CREATE TABLE public.price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id UUID NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  price NUMERIC NOT NULL CHECK (price >= 0),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX price_history_offer_id_idx ON public.price_history (offer_id);
CREATE INDEX price_history_checked_at_idx ON public.price_history (checked_at);

ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read price history" ON public.price_history;
CREATE POLICY "Public read price history"
ON public.price_history
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.price_history (offer_id, price, checked_at)
SELECT
  o.id,
  ROUND(o.price * timeline.multiplier, 0),
  timeline.checked_at
FROM public.offers o
JOIN public.products p ON p.id = o.product_id
CROSS JOIN (
  VALUES
    (1.08, (CURRENT_DATE - INTERVAL '30 days')::timestamptz),
    (1.06, (CURRENT_DATE - INTERVAL '21 days')::timestamptz),
    (1.04, (CURRENT_DATE - INTERVAL '14 days')::timestamptz),
    (1.02, (CURRENT_DATE - INTERVAL '7 days')::timestamptz),
    (1.00, (CURRENT_DATE - INTERVAL '0 days')::timestamptz)
) AS timeline(multiplier, checked_at)
WHERE p.slug = 'dyson-v15';
