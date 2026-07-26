-- Product-scoped coupons (replaces legacy store-only coupons schema)

DROP TRIGGER IF EXISTS coupons_set_updated_at ON public.coupons;
DROP POLICY IF EXISTS "Public read active verified coupons" ON public.coupons;
DROP POLICY IF EXISTS "Public read coupons" ON public.coupons;
DROP TABLE IF EXISTS public.coupons CASCADE;

CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  discount_value NUMERIC NOT NULL CHECK (discount_value >= 0),
  discount_type TEXT NOT NULL,
  expires_at DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT coupons_product_store_code_unique UNIQUE (product_id, store_id, code)
);

CREATE INDEX coupons_product_id_idx ON public.coupons (product_id);
CREATE INDEX coupons_store_id_idx ON public.coupons (store_id);
CREATE INDEX coupons_expires_at_idx ON public.coupons (expires_at);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read coupons"
ON public.coupons
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.coupons (
  product_id,
  store_id,
  code,
  discount_value,
  discount_type,
  expires_at
)
SELECT
  p.id,
  s.id,
  v.code,
  v.discount_value,
  v.discount_type,
  CURRENT_DATE + INTERVAL '30 days'
FROM public.products p
CROSS JOIN (
  VALUES
    ('mediamarkt', 'SAVE10', 10, 'percent'),
    ('trendyol', 'DYSON500', 500, 'fixed'),
    ('hepsiburada', 'EXTRA250', 250, 'fixed')
) AS v(store_slug, code, discount_value, discount_type)
JOIN public.stores s ON s.slug = v.store_slug
WHERE p.slug = 'dyson-v15';
