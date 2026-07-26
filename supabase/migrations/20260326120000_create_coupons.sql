-- Coupons table: production schema with indexes and RLS

CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  code TEXT NOT NULL,
  discount TEXT NOT NULL,
  affiliate_url TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  clicks INTEGER NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT coupons_store_code_unique UNIQUE (store_id, code)
);

CREATE INDEX IF NOT EXISTS coupons_store_id_idx ON public.coupons (store_id);
CREATE INDEX IF NOT EXISTS coupons_featured_idx ON public.coupons (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS coupons_verified_idx ON public.coupons (verified) WHERE verified = true;
CREATE INDEX IF NOT EXISTS coupons_expires_at_idx ON public.coupons (expires_at);

CREATE OR REPLACE FUNCTION public.set_coupons_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS coupons_set_updated_at ON public.coupons;

CREATE TRIGGER coupons_set_updated_at
BEFORE UPDATE ON public.coupons
FOR EACH ROW
EXECUTE FUNCTION public.set_coupons_updated_at();

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active verified coupons" ON public.coupons;

CREATE POLICY "Public read active verified coupons"
ON public.coupons
FOR SELECT
TO anon, authenticated
USING (verified = true AND expires_at > now());
