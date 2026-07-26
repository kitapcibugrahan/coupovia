-- Allow public read access for product search

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public read offers" ON public.offers;
CREATE POLICY "Public read offers"
ON public.offers
FOR SELECT
TO anon, authenticated
USING (true);

-- Stores must be readable for offer joins
DROP POLICY IF EXISTS "Public read stores" ON public.stores;
CREATE POLICY "Public read stores"
ON public.stores
FOR SELECT
TO anon, authenticated
USING (true);
