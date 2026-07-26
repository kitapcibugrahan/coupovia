-- Cashback sites linked to products and stores

CREATE TABLE public.cashback_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  cashback_percent NUMERIC NOT NULL CHECK (cashback_percent >= 0),
  cashback_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT cashback_sites_product_store_provider_unique UNIQUE (product_id, store_id, provider_name)
);

CREATE INDEX cashback_sites_product_id_idx ON public.cashback_sites (product_id);
CREATE INDEX cashback_sites_store_id_idx ON public.cashback_sites (store_id);

ALTER TABLE public.cashback_sites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read cashback sites" ON public.cashback_sites;
CREATE POLICY "Public read cashback sites"
ON public.cashback_sites
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.cashback_sites (
  product_id,
  store_id,
  provider_name,
  cashback_percent,
  cashback_url
)
SELECT
  p.id,
  s.id,
  v.provider_name,
  v.cashback_percent,
  v.cashback_url
FROM public.products p
CROSS JOIN (
  VALUES
    ('mediamarkt', 'ShopBack', 4, 'https://www.shopback.com.tr'),
    ('trendyol', 'Avantajix', 3, 'https://www.avantajix.com'),
    ('hepsiburada', 'Pazarama Cashback', 2, 'https://www.pazarama.com')
) AS v(store_slug, provider_name, cashback_percent, cashback_url)
JOIN public.stores s ON s.slug = v.store_slug
WHERE p.slug = 'dyson-v15';
