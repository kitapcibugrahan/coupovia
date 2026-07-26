-- Historical scraped product prices for chat recommendations

CREATE TABLE public.product_price_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL,
  store TEXT NOT NULL,
  price NUMERIC NOT NULL CHECK (price >= 0),
  currency TEXT NOT NULL DEFAULT 'TRY',
  scraped_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX product_price_snapshots_product_store_idx
  ON public.product_price_snapshots (product_id, store);

CREATE INDEX product_price_snapshots_scraped_at_idx
  ON public.product_price_snapshots (scraped_at DESC);

CREATE INDEX product_price_snapshots_product_store_scraped_at_idx
  ON public.product_price_snapshots (product_id, store, scraped_at DESC);

ALTER TABLE public.product_price_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read product price snapshots" ON public.product_price_snapshots;
CREATE POLICY "Public read product price snapshots"
ON public.product_price_snapshots
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public insert product price snapshots" ON public.product_price_snapshots;
CREATE POLICY "Public insert product price snapshots"
ON public.product_price_snapshots
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
